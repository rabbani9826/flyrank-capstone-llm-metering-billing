import { pool } from "../src/config/db.js";
import {
    generateApiKey,
    hashApiKey
} from "../src/utils/apiKey.js";

async function rotateApiKey() {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const tenantResult = await client.query(
            `SELECT id FROM tenants WHERE email = $1`, ["demo@example.com"]
        );

        if (tenantResult.rowCount === 0) {
            throw new Error("Tenant not found");
        }

        const tenantId = tenantResult.rows[0].id;

        const newApiKey = generateApiKey();
        const keyHash = hashApiKey(newApiKey);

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

        console.log("\nAPI KEY GENERATED SUCCESSFULLY!");
        console.log("Tenant ID:", tenantId);
        console.log("NEW API KEY:", newApiKey);
        console.log("Save this key securely!");

    } catch (error) {
        await client.query("ROLLBACK");
        console.error("Error:", error.message);
    } finally {
        client.release();
        await pool.end();
    }
}

rotateApiKey();