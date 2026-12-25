import "dotenv/config";
import pg from "pg";

import {
    generateApiKey,
    hashApiKey
} from "../src/utils/apiKey.js";

const { Pool } = pg;

const pool = new Pool({
    connectionString: process.env.NEON_DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

async function rotateApiKey() {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const tenantResult = await client.query(
            `SELECT id FROM tenants
             WHERE email = $1`, ["demo@example.com"]
        );

        if (tenantResult.rowCount === 0) {
            throw new Error("Demo Company not found");
        }

        const tenantId = tenantResult.rows[0].id;

        let newApiKey;
        let keyHash;
        let uniqueKeyFound = false;

        for (let attempt = 0; attempt < 10; attempt++) {
            newApiKey = generateApiKey();
            keyHash = hashApiKey(newApiKey);

            const existing = await client.query(
                `SELECT 1 FROM api_keys
                 WHERE key_hash = $1`, [keyHash]
            );

            if (existing.rowCount === 0) {
                uniqueKeyFound = true;
                break;
            }
        }

        if (!uniqueKeyFound) {
            throw new Error(
                "Could not generate a unique API key. Check apiKey.js."
            );
        }

        const updateResult = await client.query(
            `UPDATE api_keys
             SET key_hash = $1
             WHERE tenant_id = $2`, [keyHash, tenantId]
        );

        if (updateResult.rowCount === 0) {
            await client.query(
                `INSERT INTO api_keys (tenant_id, key_hash)
                 VALUES ($1, $2)`, [tenantId, keyHash]
            );
        }

        await client.query("COMMIT");

        console.log("API key successfully rotated.");
        console.log("Tenant: Demo Company");
        console.log("New API key:", newApiKey);
        console.log("Save it securely. It cannot be recovered later.");

    } catch (error) {
        await client.query("ROLLBACK");
        console.error("Rotation failed:", error.message);
    } finally {
        client.release();
        await pool.end();
    }
}

rotateApiKey();