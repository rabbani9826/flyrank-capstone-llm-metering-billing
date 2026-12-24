import { pool } from "../config/db.js";

const PLAN_PRICES = {
    Free: 0,
    Pro: 499
};

const API_OVERAGE_RATE = 10;
const TOKEN_OVERAGE_RATE = 5;

export async function calculateBilling(tenantId) {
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
        throw new Error("No active subscription found");
    }

    const plan = subscriptionResult.rows[0];

    // Get usage during billing period
    const usageResult = await pool.query(
        `SELECT
            COUNT(*) AS total_api_calls,
            COALESCE(SUM(tokens_used), 0) AS total_tokens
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

    const totalApiCalls = Number(usage.total_api_calls);
    const totalTokens = Number(usage.total_tokens);

    const apiLimit = Number(plan.api_call_limit);
    const tokenLimit = Number(plan.token_limit);

    // Calculate overage
    const extraApiCalls = Math.max(
        0,
        totalApiCalls - apiLimit
    );

    const extraTokens = Math.max(
        0,
        totalTokens - tokenLimit
    );

    const basePrice = PLAN_PRICES[plan.plan_name];

    if (basePrice === undefined) {
        throw new Error("Pricing not configured for this plan");
    }

    const apiOverageCharge =
        Math.ceil(extraApiCalls / 1000) * API_OVERAGE_RATE;

    const tokenOverageCharge =
        Math.ceil(extraTokens / 100000) * TOKEN_OVERAGE_RATE;

    const totalAmount =
        basePrice +
        apiOverageCharge +
        tokenOverageCharge;

    return {
        plan: plan.plan_name,

        billingPeriod: {
            start: plan.current_period_start,
            end: plan.current_period_end
        },

        usage: {
            totalApiCalls,
            apiLimit,
            totalTokens,
            tokenLimit
        },

        charges: {
            currency: "INR",
            basePrice,
            apiOverageCharge,
            tokenOverageCharge,
            totalAmount
        }
    };
}