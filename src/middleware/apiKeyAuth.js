import { pool } from "../config/db.js";
import { hashApiKey } from "../utils/apiKey.js";

export async function apiKeyAuth(req, res, next) {
    try {
        const apiKey = req.headers["x-api-key"];

        if (!apiKey) {
            return res.status(401).json({
                success: false,
                message: "API key is required"
            });
        }

        const keyHash = hashApiKey(apiKey);

        const result = await pool.query(
            `SELECT tenant_id
             FROM api_keys
             WHERE key_hash = $1`, [keyHash]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid API key"
            });
        }

        req.tenantId = result.rows[0].tenant_id;

        next();

    } catch (error) {
        console.error("API authentication error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Authentication failed"
        });
    }
}