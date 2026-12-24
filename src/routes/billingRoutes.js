import express from "express";
import { apiKeyAuth } from "../middleware/apiKeyAuth.js";
import { calculateBilling } from "../services/billingService.js";

const router = express.Router();

router.get("/summary", apiKeyAuth, async(req, res) => {
    try {
        const billing = await calculateBilling(req.tenantId);

        return res.status(200).json({
            success: true,
            message: "Billing summary calculated successfully",
            billing
        });

    } catch (error) {
        console.error("Billing error:", error.message);

        return res.status(
            error.message === "No active subscription found" ? 403 : 500
        ).json({
            success: false,
            message: error.message || "Failed to calculate billing"
        });
    }
});

export default router;