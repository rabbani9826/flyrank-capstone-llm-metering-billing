# Capstone Evidence – LLM Usage Metering & Billing Service

## Project Information

- **Project:** LLM Usage Metering & Billing Service
- **Product:** MeterFlow
- **Program:** FlyRank Backend Internship
- **Assignment:** Week 8 Capstone
- **Backend:** Node.js, Express.js
- **Database:** Neon PostgreSQL
- **Frontend:** React + Vite
- **AI Provider:** Groq

## 1. Live Deployment

- **Frontend Dashboard:** https://flyrank-capstone-llm-metering-billi.vercel.app
- **Backend API:** https://flyrank-capstone-billing-api.onrender.com
- **Health Check:** https://flyrank-capstone-billing-api.onrender.com/health
- **GitHub Repository:** https://github.com/rabbani9826/flyrank-capstone-llm-metering-billing

## 2. Implemented Features

- Tenant registration
- API key generation and SHA-256 authentication
- API usage metering
- Monthly API call and token quota enforcement
- Subscription plan management
- Usage analytics and endpoint breakdown
- Simulated billing calculations
- Groq-powered MeterFlow AI assistant
- React dashboard with usage charts
- PostgreSQL database integration

## 3. API Testing Evidence

The backend was tested using Thunder Client.

| Test | Expected Result |
|---|---|
| Health check | HTTP 200 |
| Tenant registration | HTTP 201 |
| API key authentication | HTTP 200 |
| Missing/invalid API key | HTTP 401 |
| Usage tracking | Usage record created |
| Quota exceeded | HTTP 429 |
| Analytics endpoint | HTTP 200 |
| Billing summary | HTTP 200 |

## 4. Database Evidence

PostgreSQL database operations were inspected using pgAdmin 4.

The database stores:
- Tenant information
- API key hashes
- Subscription plans
- Tenant subscriptions
- Usage records
- LLM usage and token information

## 5. Dashboard Evidence

The MeterFlow dashboard displays:
- Total API calls
- Tokens consumed
- Remaining API quota
- Monthly quota consumption
- Daily API usage chart
- Endpoint usage breakdown
- Billing summary
- AI chatbot assistance

## 6. Billing Configuration

The project uses simulated billing.

| Plan | Monthly Price | API Calls | Token Limit |
|---|---:|---:|---:|
| Free | ₹0 | 1,000 | 100,000 |
| Pro | ₹499 | 10,000 | 1,000,000 |

Demonstration overage rates:
- Additional 1,000 API calls: ₹10
- Additional 100,000 tokens: ₹5

No real payments are collected.

## 7. Deployment Architecture

- Frontend hosted on Vercel
- Backend hosted on Render
- PostgreSQL hosted on Neon
- AI integration powered by Groq
- Source code maintained on GitHub

## 8. Conclusion

The Week 8 capstone demonstrates a full-stack LLM usage metering and simulated billing platform with tenant authentication, usage tracking, quota enforcement, analytics, AI assistance, and cloud deployment.

**Repository:** https://github.com/rabbani9826/flyrank-capstone-llm-metering-billing