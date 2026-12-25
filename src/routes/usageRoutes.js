import express from "express";
import { apiKeyAuth } from "../middleware/apiKeyAuth.js";
import { quotaCheck } from "../middleware/quotaCheck.js";

import {
    createRequestHash,
    findIdempotentRequest,
    createUsageRecord
} from "../services/idempotencyService.js";

const router = express.Router();

router.post("/record", apiKeyAuth, async(req, res, next) => {
    try {
        const idempotencyKey = req.headers["idempotency-key"];

        if (!idempotencyKey || typeof idempotencyKey !== "string") {
            return res.status(400).json({
                success: false,
                message: "Idempotency-Key header is required"
            });
        }

        const { usageType = "api_call", quantity = 1 } = req.body;

        if (!["api_call", "tokens"].includes(usageType) ||
            !Number.isSafeInteger(quantity) ||
            quantity <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid usageType or quantity"
            });
        }

        const requestData = { usageType, quantity };
        const requestHash = createRequestHash(requestData);

        const existing = await findIdempotentRequest(
            req.tenantId,
            idempotencyKey
        );

        if (existing) {
            if (existing.request_hash !== requestHash) {
                return res.status(409).json({
                    success: false,
                    message: "Idempotency key was already used with different request data"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Duplicate request detected; existing usage returned",
                usage: existing
            });
        }

        req.usageRequest = {
            idempotencyKey,
            requestHash,
            usageType,
            quantity
        };

        next();

    } catch (error) {
        console.error("Usage validation error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to validate usage request"
        });
    }
}, quotaCheck, async(req, res) => {
    try {
        const {
            idempotencyKey,
            requestHash,
            usageType,
            quantity
        } = req.usageRequest;

        const usage = await createUsageRecord({
            tenantId: req.tenantId,
            idempotencyKey,
            requestHash,
            endpoint: req.originalUrl,
            method: req.method,
            usageType,
            quantity
        });

        if (!usage) {
            const existing = await findIdempotentRequest(
                req.tenantId,
                idempotencyKey
            );

            if (!existing) {
                return res.status(500).json({
                    success: false,
                    message: "Could not confirm usage record"
                });
            }

            if (existing.request_hash !== requestHash) {
                return res.status(409).json({
                    success: false,
                    message: "Idempotency key was used with different request data"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Duplicate request detected; existing usage returned",
                usage: existing
            });
        }

        return res.status(201).json({
            success: true,
            message: "Usage recorded successfully",
            usage
        });

    } catch (error) {
        console.error("Usage recording error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to record usage"
        });
    }
});

export default router;