import { pool } from "../config/db.js";

export async function quotaCheck(req, res, next) {
    try {
        const tenantId = req.tenantId;

        if (!tenantId) {
            return res.status(401).json({
                success: false,
                message: "Tenant authentication required"
            });
        }

        // Get the tenant's active subscription and plan limits
        const subscriptionResult = await pool.query(
            `SELECT
                p.api_call_limit,
                p.token_limit,
                s.current_period_start,
                s.current_period_end
             FROM subscriptions s
             JOIN plans p ON p.id = s.plan_id
             WHERE s.tenant_id = $1
               AND s.status = 'active'
               AND s.current_period_start <= NOW()
               AND s.current_period_end > NOW()
             ORDER BY s.created_at DESC
             LIMIT 1`, [tenantId]
        );

        if (subscriptionResult.rows.length === 0) {
            return res.status(403).json({
                success: false,
                message: "No active subscription found"
            });
        }

        const plan = subscriptionResult.rows[0];

        // Calculate usage within the current billing period
        const usageResult = await pool.query(
            `SELECT
                COUNT(*) AS api_calls,
                COALESCE(SUM(tokens_used), 0) AS tokens_used
             FROM usage_records
             WHERE tenant_id = $1
               AND created_at >= $2
               AND created_at < $3`, [
                tenantId,
                plan.current_period_start,
                plan.current_period_end
            ]
        );

        const usage = usageResult.rows[0];

        const apiCalls = Number(usage.api_calls);
        const tokensUsed = Number(usage.tokens_used);

        const apiLimit = Number(plan.api_call_limit);
        const tokenLimit = Number(plan.token_limit);

        // Check API call limit
        if (apiCalls >= apiLimit) {
            return res.status(429).json({
                success: false,
                message: "API call limit exceeded",
                usage: {
                    apiCalls,
                    apiLimit
                }
            });
        }

        // Check token limit
        if (tokensUsed >= tokenLimit) {
            return res.status(429).json({
                success: false,
                message: "Token limit exceeded",
                usage: {
                    tokensUsed,
                    tokenLimit
                }
            });
        }

        // Attach usage information
        req.usage = {
            apiCalls,
            apiLimit,
            tokensUsed,
            tokenLimit
        };

        next();

    } catch (error) {
        console.error("Quota check error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to check usage quota"
        });
    }
}