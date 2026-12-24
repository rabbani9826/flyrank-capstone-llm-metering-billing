import { pool } from "../config/db.js";

export async function usageTracking(req, res, next) {
    try {
        const tenantId = req.tenantId;

        if (!tenantId) {
            return res.status(401).json({
                success: false,
                message: "Tenant authentication required"
            });
        }

        const result = await pool.query(
            `INSERT INTO usage_records
                (tenant_id, endpoint, request_method, tokens_used)
             VALUES ($1, $2, $3, $4)
             RETURNING id`, [
                tenantId,
                req.originalUrl,
                req.method,
                0
            ]
        );

        req.usageRecordId = result.rows[0].id;

        next();

    } catch (error) {
        console.error("Usage tracking error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to record API usage"
        });
    }
}