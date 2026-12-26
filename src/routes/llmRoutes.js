import express from "express";
import { createHash } from "crypto";

import { pool } from "../config/db.js";
import { apiKeyAuth } from "../middleware/apiKeyAuth.js";
import { quotaCheck } from "../middleware/quotaCheck.js";
import { generateGroqResponse } from "../services/groqService.js";

const router = express.Router();

// Generate a SHA-256 hash for request data.
function createRequestHash(data) {
    return createHash("sha256")
        .update(JSON.stringify(data))
        .digest("hex");
}

// Validate token counts.
function normalizeTokenCount(value) {
    let count = 0;

    if (value !== null && value !== undefined) {
        count = Number(value);
    }

    if (!Number.isSafeInteger(count) || count < 0) {
        throw new Error("Invalid token usage returned by AI provider");
    }

    return count;
}

// Validate incoming LLM request and check duplicate requests.
async function validateLLMRequest(req, res, next) {
    try {
        const idempotencyKey = req.headers["idempotency-key"];

        if (
            typeof idempotencyKey !== "string" ||
            !idempotencyKey.trim() ||
            idempotencyKey.length > 255
        ) {
            return res.status(400).json({
                success: false,
                message: "A valid Idempotency-Key header is required"
            });
        }

        const body = req.body || {};
        const message = body.message;
        const systemPrompt = body.systemPrompt;

        if (
            typeof message !== "string" ||
            !message.trim() ||
            message.length > 12000
        ) {
            return res.status(400).json({
                success: false,
                message: "Message is required and must be at most 12000 characters"
            });
        }

        if (
            systemPrompt !== undefined &&
            (
                typeof systemPrompt !== "string" ||
                systemPrompt.length > 2000
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "System prompt must be a string of at most 2000 characters"
            });
        }

        const model =
            process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

        const requestData = {
            message: message.trim(),
            systemPrompt: systemPrompt || null,
            model: model
        };

        const requestHash = createRequestHash(requestData);

        const existing = await pool.query(
            `SELECT
                id,
                request_hash,
                provider,
                model,
                prompt_tokens,
                completion_tokens,
                total_tokens,
                tokens_used,
                request_status,
                response_content
             FROM usage_records
             WHERE tenant_id = $1
               AND idempotency_key = $2
             LIMIT 1`, [req.tenantId, idempotencyKey]
        );

        if (existing.rows.length > 0) {
            const record = existing.rows[0];

            if (record.request_hash !== requestHash) {
                return res.status(409).json({
                    success: false,
                    message: "Idempotency key was already used with different request data"
                });
            }

            if (record.request_status === "failed") {
                return res.status(409).json({
                    success: false,
                    message: "Previous request failed. Please use a new Idempotency-Key."
                });
            }

            let previousTotal = record.total_tokens;

            if (previousTotal === null || previousTotal === undefined) {
                previousTotal = record.tokens_used;
            }

            if (previousTotal === null || previousTotal === undefined) {
                previousTotal = 0;
            }

            return res.status(200).json({
                success: true,
                message: "Duplicate request detected; existing usage returned",
                provider: record.provider,
                model: record.model,
                answer: record.response_content,
                usage: {
                    id: record.id,
                    promptTokens: Number(record.prompt_tokens || 0),
                    completionTokens: Number(record.completion_tokens || 0),
                    totalTokens: Number(previousTotal)
                },
                note: "No new Groq request was made."
            });
        }

        req.llmRequest = {
            idempotencyKey: idempotencyKey,
            requestHash: requestHash,
            message: message.trim(),
            systemPrompt: systemPrompt
        };

        next();

    } catch (error) {
        console.error("LLM validation error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to validate LLM request"
        });
    }
}

// Generate AI response and save usage in PostgreSQL.
async function runLLM(req, res) {
    try {
        const request = req.llmRequest;

        const result = await generateGroqResponse({
            message: request.message,
            systemPrompt: request.systemPrompt
        });

        const usage = result.usage || {};

        const promptTokens = normalizeTokenCount(
            usage.promptTokens
        );

        const completionTokens = normalizeTokenCount(
            usage.completionTokens
        );

        const reportedTotal = normalizeTokenCount(
            usage.totalTokens
        );

        let totalTokens = reportedTotal;

        if (totalTokens === 0) {
            totalTokens = promptTokens + completionTokens;
        }

        if (totalTokens !== promptTokens + completionTokens) {
            throw new Error(
                "AI provider returned inconsistent token totals"
            );
        }

        const saved = await pool.query(
            `INSERT INTO usage_records (
                tenant_id,
                endpoint,
                request_method,
                tokens_used,
                total_tokens,
                request_hash,
                usage_type,
                quantity,
                idempotency_key,
                provider,
                model,
                prompt_tokens,
                completion_tokens,
                request_status,
                response_content
            )
            VALUES (
                $1, $2, $3, $4, $5, $6, $7,
                $8, $9, $10, $11, $12, $13,
                'completed', $14
            )
            ON CONFLICT (tenant_id, idempotency_key)
            WHERE idempotency_key IS NOT NULL
            DO NOTHING
            RETURNING id`, [
                req.tenantId,
                req.originalUrl,
                req.method,
                totalTokens,
                totalTokens,
                request.requestHash,
                "api_call",
                1,
                request.idempotencyKey,
                result.provider,
                result.model,
                promptTokens,
                completionTokens,
                result.answer
            ]
        );

        if (saved.rows.length === 0) {
            return res.status(409).json({
                success: false,
                message: "This idempotency key was processed concurrently. Check the usage record before retrying."
            });
        }

        return res.status(200).json({
            success: true,
            message: "LLM response generated and usage recorded",
            provider: result.provider,
            model: result.model,
            answer: result.answer,
            usage: {
                id: saved.rows[0].id,
                promptTokens: promptTokens,
                completionTokens: completionTokens,
                totalTokens: totalTokens
            }
        });

    } catch (error) {
        console.error("\n========== GROQ API ERROR ==========");
        console.error("Message:", error.message);
        console.error("Status:", error.status);
        console.error("Code:", error.code);
        console.error("Type:", error.type);
        console.error("Provider error:", error.error);
        console.error("====================================\n");

        if (error.status === 429) {
            return res.status(503).json({
                success: false,
                message: "The AI provider is temporarily rate-limited. Please try again later."
            });
        }

        return res.status(502).json({
            success: false,
            message: "The AI provider request failed"
        });
    }
}

// POST /api/llm/chat
router.post(
    "/chat",
    apiKeyAuth,
    validateLLMRequest,
    quotaCheck,
    runLLM
);

export default router;