import express from "express";

import { createTenant } from "../controllers/tenantController.js";
import { apiKeyAuth } from "../middleware/apiKeyAuth.js";
import { usageTracking } from "../middleware/usageTracking.js";
import { quotaCheck } from "../middleware/quotaCheck.js";

const router = express.Router();

router.post("/register", createTenant);

router.get(
    "/me",
    apiKeyAuth,
    quotaCheck,
    usageTracking,
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "API key authenticated successfully",
            tenantId: req.tenantId,
            usage: req.usage
        });
    }
);

export default router;