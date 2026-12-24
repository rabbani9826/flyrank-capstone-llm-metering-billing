
# Usage Metering & Billing Engine

## 1. Problem Statement
Build a multi-tenant backend service that tracks API calls and AI token usage, enforces subscription quotas, calculates costs, and manages subscriptions using Stripe Test Mode.

## 2. Technology Stack
- JavaScript (ES Modules)
- Node.js and Express
- PostgreSQL
- Stripe Test Mode
- Docker
- Render
- Thunder Client

## 3. Subscription Plans

| Feature | Free | Pro |
|---|---:|---:|
| API calls/month | 1,000 | 10,000 |
| AI tokens/month | 100,000 | 1,000,000 |

## 4. Database Design

The database contains eight tables:
- tenants
- plans
- subscriptions
- api_keys
- usage_events
- monthly_usage
- stripe_events
- monthly_usage_rollups

Each tenant's usage and subscription records are associated with its tenant ID.

## 5. Architecture

Client → Express Routes → Controllers → Services → PostgreSQL.

Stripe Checkout and verified webhooks handle subscription synchronization.

A background job generates monthly usage summaries with retry and failure logging.

## 6. API Design

- POST /api/usage/generate
- GET /api/usage
- GET /api/usage/history
- GET /api/plans
- POST /api/billing/checkout
- GET /api/billing/subscription
- POST /api/webhooks/stripe
- GET /health

## 7. Idempotency

Every billable request requires an Idempotency-Key.

A unique database constraint on tenant ID and idempotency key prevents duplicate usage events.

Repeated requests with the same key and payload return the original result. Reusing a key with a different payload returns HTTP 409.

## 8. Quota Enforcement

Requests are allowed when current usage plus requested usage does not exceed the subscription limit.

- HTTP 429: Usage quota exceeded.
- HTTP 402: Payment or subscription upgrade required.
- HTTP 409: Idempotency key conflict.

Quota checks and usage updates will be transaction-safe.

## 9. Cost Calculation

AI token costs use separate rates for uncached input, cached input, and output tokens.

Cached tokens are included in input tokens. Reasoning tokens are included in output tokens.

Money is stored using integer micro-units, never floating-point values.

## 10. Stripe Integration

Stripe Test Mode will handle:
- Checkout sessions
- Subscription creation and updates
- Subscription cancellation
- Webhook signature verification
- Duplicate event prevention

Supported events:
- checkout.session.completed
- customer.subscription.updated
- customer.subscription.deleted

## 11. Explicit Non-Goals

The core project will not include:
- Real payment processing
- Invoice generation
- Proration
- Overage billing

These are optional stretch goals.

## 12. Deployment

The backend will be deployed on Render with PostgreSQL. Secrets will be managed using environment variables.

## 13. Success Criteria

- Exactly-once usage metering
- Correct quota enforcement
- Accurate token cost calculations
- Working Stripe Test Mode integration
- Verified and deduplicated webhooks
- Tenant data isolation
- Reproducible deployment and documentation
