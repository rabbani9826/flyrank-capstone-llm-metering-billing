import express from "express";
import { pool } from "../config/db.js";
import { apiKeyAuth } from "../middleware/apiKeyAuth.js";

const router = express.Router();

router.get("/overview", apiKeyAuth, async(req, res) => {
    try {
        const tenantId = req.tenantId;

        // Get active subscription and plan
        const subscriptionResult = await pool.query(
            `SELECT
                p.name AS plan_name,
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

        // Fetch summary, endpoint breakdown and daily usage
        const [summaryResult, endpointResult, dailyResult] =
        await Promise.all([
            pool.query(
                `SELECT
                        COUNT(*) AS total_api_calls,
                        COALESCE(SUM(tokens_used), 0) AS total_tokens_used
                     FROM usage_records
                     WHERE tenant_id = $1
                       AND created_at >= $2
                       AND created_at < $3`, [
                    tenantId,
                    plan.current_period_start,
                    plan.current_period_end
                ]
            ),

            pool.query(
                `SELECT
                        endpoint,
                        request_method,
                        COUNT(*) AS total_calls,
                        COALESCE(SUM(tokens_used), 0) AS total_tokens
                     FROM usage_records
                     WHERE tenant_id = $1
                       AND created_at >= $2
                       AND created_at < $3
                     GROUP BY endpoint, request_method
                     ORDER BY total_calls DESC`, [
                    tenantId,
                    plan.current_period_start,
                    plan.current_period_end
                ]
            ),

            pool.query(
                `SELECT
                        DATE(created_at) AS usage_date,
                        COUNT(*) AS api_calls,
                        COALESCE(SUM(tokens_used), 0) AS tokens_used
                     FROM usage_records
                     WHERE tenant_id = $1
                       AND created_at >= GREATEST(
                           $2::timestamptz,
                           NOW() - INTERVAL '6 days'
                       )
                       AND created_at < $3
                     GROUP BY DATE(created_at)
                     ORDER BY usage_date ASC`, [
                    tenantId,
                    plan.current_period_start,
                    plan.current_period_end
                ]
            )
        ]);

        const totalApiCalls = Number(
            summaryResult.rows[0].total_api_calls
        );

        const totalTokensUsed = Number(
            summaryResult.rows[0].total_tokens_used
        );

        const apiLimit = Number(plan.api_call_limit);
        const tokenLimit = Number(plan.token_limit);

        return res.status(200).json({
            success: true,
            message: "Usage analytics retrieved successfully",

            subscription: {
                plan: plan.plan_name,
                apiLimit,
                tokenLimit,
                periodStart: plan.current_period_start,
                periodEnd: plan.current_period_end
            },

            usage: {
                totalApiCalls,
                totalTokensUsed,
                remainingApiCalls: Math.max(
                    0,
                    apiLimit - totalApiCalls
                ),
                remainingTokens: Math.max(
                    0,
                    tokenLimit - totalTokensUsed
                )
            },

            endpointBreakdown: endpointResult.rows.map(row => ({
                endpoint: row.endpoint,
                method: row.request_method,
                totalCalls: Number(row.total_calls),
                totalTokens: Number(row.total_tokens)
            })),

            dailyUsage: dailyResult.rows.map(row => ({
                date: row.usage_date,
                apiCalls: Number(row.api_calls),
                tokensUsed: Number(row.tokens_used)
            }))
        });

    } catch (error) {
        console.error("Analytics error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve usage analytics"
        });
    }
});

export default router;