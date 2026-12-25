import express from "express";
import { createHash } from "crypto";

import { pool } from "../config/db.js";
import { apiKeyAuth } from "../middleware/apiKeyAuth.js";
import { quotaCheck } from "../middleware/quotaCheck.js";
import { generateGroqResponse } from "../services/groqService.js";

const router = express.Router();

function createRequestHash(data) {
    return createHash("sha256")
        .update(JSON.stringify(data))
        .digest("hex");
}

// Validate request and check for an existing idempotent result.
async function validateLLMRequest(req, res, next) {
    try {
        const idempotencyKey = req.headers["idempotency-key"];

        if (
            typeof idempotencyKey !== "string" ||
            idempotencyKey.trim().length < 1 ||
            idempotencyKey.length > 255
        ) {
            return res.status(400).json({
                success: false,
                message: "A valid Idempotency-Key header is required"
            });
        }

        const { message, systemPrompt } = req.body || {};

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
            model
        };

        const requestHash = createRequestHash(requestData);

        const existing = await pool.query(
            `SELECT *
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

            return res.status(200).json({
                success: true,
                message: "Duplicate request detected; existing usage returned",
                usage: {
                    id: record.id,
                    provider: record.provider,
                    model: record.model,
                    promptTokens: Number(record.prompt_tokens || 0),
                    completionTokens: Number(record.completion_tokens || 0),
                    totalTokens: Number(record.tokens_used || 0)
                },
                note: "The original AI response is not stored in this version. No new Groq request was made."
            });
        }

        req.llmRequest = {
            idempotencyKey,
            requestHash,
            message: message.trim(),
            systemPrompt
        };

        next();

    } catch (error) {
        console.error("LLM validation error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to validate LLM request"
        });
    }
}

// Generate AI response and record usage.
async function runLLM(req, res) {
    try {
        const {
            idempotencyKey,
            requestHash,
            message,
            systemPrompt
        } = req.llmRequest;

        const result = await generateGroqResponse({
            message,
            systemPrompt
        });

        const promptTokens = Number(result.usage.promptTokens);
        const completionTokens = Number(result.usage.completionTokens);

        // Calculate total tokens from prompt and completion tokens.
        const totalTokens = promptTokens + completionTokens;

        const saved = await pool.query(
            `INSERT INTO usage_records (
        tenant_id,
        endpoint,
        request_method,
        tokens_used,
        request_hash,
        usage_type,
        quantity,
        idempotency_key,
        provider,
        model,
        prompt_tokens,
        completion_tokens
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
    ON CONFLICT (tenant_id, idempotency_key)
    WHERE idempotency_key IS NOT NULL
    DO NOTHING
    RETURNING id`, [
                req.tenantId,
                req.originalUrl,
                req.method,
                totalTokens,
                requestHash,
                "api_call",
                1,
                idempotencyKey,
                result.provider,
                result.model,
                promptTokens,
                completionTokens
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
                promptTokens,
                completionTokens,
                totalTokens
            }
        });

    } catch (error) {
        console.error("LLM request error:", error.message);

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

router.post(
    "/chat",
    apiKeyAuth,
    validateLLMRequest,
    quotaCheck,
    runLLM
);

export default router;