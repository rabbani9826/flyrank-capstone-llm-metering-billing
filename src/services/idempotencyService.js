import { pool } from "../config/db.js";
import crypto from "crypto";

export function createRequestHash(data) {
    return crypto
        .createHash("sha256")
        .update(JSON.stringify(data))
        .digest("hex");
}

export async function findIdempotentRequest(
    tenantId,
    idempotencyKey
) {
    const result = await pool.query(
        `SELECT id, request_hash, usage_type, quantity,
                endpoint, request_method, created_at
         FROM usage_records
         WHERE tenant_id = $1
           AND idempotency_key = $2`, [tenantId, idempotencyKey]
    );

    return result.rows[0] || null;
}

export async function createUsageRecord({
    tenantId,
    idempotencyKey,
    requestHash,
    endpoint,
    method,
    usageType,
    quantity
}) {
    const result = await pool.query(
        `INSERT INTO usage_records (
            tenant_id,
            endpoint,
            request_method,
            tokens_used,
            usage_type,
            quantity,
            idempotency_key,
            request_hash
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (tenant_id, idempotency_key)
         WHERE idempotency_key IS NOT NULL
         DO NOTHING
         RETURNING *`, [
            tenantId,
            endpoint,
            method,
            usageType === "tokens" ? quantity : 0,
            usageType,
            quantity,
            idempotencyKey,
            requestHash
        ]
    );

    return result.rows[0] || null;
}