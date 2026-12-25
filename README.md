# LLM Usage Metering & Billing Service

A backend service developed for the FlyRank Backend Internship Week 8 Capstone. It provides tenant registration, API key authentication, usage tracking, quota enforcement, usage analytics, and simulated billing.

## Live Deployment

- **Backend API:** https://flyrank-capstone-billing-api.onrender.com
- **Health Check:** https://flyrank-capstone-billing-api.onrender.com/health
- **GitHub Repository:** https://github.com/rabbani9826/flyrank-capstone-llm-metering-billing

## Technology Stack

- Node.js
- Express.js
- PostgreSQL
- Neon PostgreSQL
- Render
- JavaScript (ES Modules)
- Helmet
- Thunder Client

## Features

- Tenant registration
- Secure API key generation and SHA-256 hashing
- API key authentication middleware
- API usage tracking
- Monthly API call and token quota enforcement
- Usage analytics and endpoint breakdown
- Simulated billing calculations
- PostgreSQL database integration
- REST API deployment on Render

## Subscription Plans

| Plan | API Calls | Token Limit |
|---|---:|---:|
| Free | 1,000/month | 100,000/month |
| Pro | 10,000/month | 1,000,000/month |

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/api/tenants/register` | Register a tenant |
| GET | `/api/tenants/me` | Authenticate tenant and check quota |
| GET | `/api/analytics/overview` | Retrieve usage analytics |
| GET | `/api/billing/summary` | Retrieve billing summary |

Protected endpoints require the `x-api-key` HTTP header.

## Simulated Billing

The project uses simulated billing rather than real payment processing.

- Free plan: ₹0/month
- Pro plan: ₹499/month
- Additional 1,000 API calls: ₹10
- Additional 100,000 tokens: ₹5

These are demonstration prices.

## Local Setup

1. Clone the repository:

   `git clone https://github.com/rabbani9826/flyrank-capstone-llm-metering-billing.git`

2. Navigate into the project:

   `cd flyrank-capstone-llm-metering-billing`

3. Install dependencies:

   `npm install`

4. Configure environment variables using `.env.example`.

5. Start the development server:

   `npm run dev`

The local API runs on port 5000 by default.

## Environment Variables

Configure the following variables in your `.env` file:

- `DB_HOST`
- `DB_PORT`
- `DB_NAME`
- `DB_USER`
- `DB_PASSWORD`

Never commit `.env` or expose database credentials or API keys.

## Testing

The API was tested using Thunder Client, including:

- Successful tenant registration
- API key authentication
- Usage tracking
- Quota enforcement with HTTP 429 responses
- Analytics retrieval
- Billing summary retrieval
- Health check

## Deployment

- Backend hosting: Render
- PostgreSQL hosting: Neon
- Source control: GitHub

## Project Information

**Project:** LLM Usage Metering & Billing Service  
**Program:** FlyRank Backend Internship  
**Assignment:** Week 8 Capstone  
**Language:** JavaScript