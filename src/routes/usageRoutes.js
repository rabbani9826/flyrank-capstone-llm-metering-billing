import express from "express";

import { apiKeyAuth } from "../middleware/apiKeyAuth.js";
import { quotaCheck } from "../middleware/quotaCheck.js";

import {
    validateUsageRequest,
    validateIdempotencyKey
} from "../utils/usageValidation.js";

import {
    createRequestHash,
    findIdempotentRequest,
    createUsageRecord
} from "../services/idempotencyService.js";

const router = express.Router();

// POST /api/usage/record
router.post(
    "/record",
    apiKeyAuth,
    async(req, res, next) => {
        try {
            // Validate idempotency key
            const idempotencyKey = req.headers["idempotency-key"];

            if (!validateIdempotencyKey(idempotencyKey)) {
                return res.status(400).json({
                    success: false,
                    message: "A valid Idempotency-Key header is required"
                });
            }

            // Validate usage data
            const {
                usageType = "api_call",
                    quantity = 1
            } = req.body;

            const validation = validateUsageRequest(
                usageType,
                quantity
            );

            if (!validation.valid) {
                return res.status(400).json({
                    success: false,
                    message: validation.message
                });
            }

            // Generate request hash
            const requestData = {
                usageType,
                quantity
            };

            const requestHash = createRequestHash(requestData);

            // Check for an existing request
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

            // Store validated request details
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
    },

    // Check tenant quota
    quotaCheck,

    // Record usage
    async(req, res) => {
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

            // Handle duplicate insertion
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
    }
);

export default router;