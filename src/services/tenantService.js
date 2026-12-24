import { pool } from "../config/db.js";
import { generateApiKey, hashApiKey } from "../utils/apiKey.js";

export async function registerTenant(name, email) {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // 1. Create tenant
        const tenantResult = await client.query(
            `INSERT INTO tenants (name, email)
       VALUES ($1, $2)
       RETURNING id, name, email, created_at`, [name, email]
        );

        const tenant = tenantResult.rows[0];

        // 2. Find the Free plan
        const planResult = await client.query(
            `SELECT id, name, api_call_limit, token_limit
       FROM plans
       WHERE name = 'Free'`
        );

        if (planResult.rows.length === 0) {
            throw new Error("Free plan not found");
        }

        const freePlan = planResult.rows[0];

        // 3. Generate API key
        const apiKey = generateApiKey();
        const keyHash = hashApiKey(apiKey);

        // 4. Store API key hash
        await client.query(
            `INSERT INTO api_keys (tenant_id, key_hash)
       VALUES ($1, $2)`, [tenant.id, keyHash]
        );

        // 5. Create Free subscription
        await client.query(
            `INSERT INTO subscriptions
       (tenant_id, plan_id, status, current_period_start, current_period_end)
       VALUES ($1, $2, 'active', NOW(), NOW() + INTERVAL '1 month')`, [tenant.id, freePlan.id]
        );

        // 6. Commit transaction
        await client.query("COMMIT");

        return {
            tenant,
            apiKey,
            plan: {
                name: freePlan.name,
                api_call_limit: freePlan.api_call_limit,
                token_limit: freePlan.token_limit
            }
        };

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
}