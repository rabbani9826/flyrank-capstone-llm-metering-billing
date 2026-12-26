# LLM Usage Metering & Billing Service

A full-stack usage metering and billing platform developed for the **FlyRank Backend Internship – Week 8 Capstone**.

The application helps organizations monitor API consumption, manage tenant subscriptions, enforce usage quotas, analyze API activity, and calculate billing charges. It also includes a Groq-powered AI chatbot that helps users understand their usage, quotas, and billing information.

## Live Deployment

| Component | Link |
|---|---|
| Frontend Dashboard | https://flyrank-capstone-llm-metering-billi.vercel.app |
| Backend API | https://flyrank-capstone-billing-api.onrender.com |
| Backend Health Check | https://flyrank-capstone-billing-api.onrender.com/health |
| GitHub Repository | https://github.com/rabbani9826/flyrank-capstone-llm-metering-billing |

## Technology Stack

### Backend
- Node.js
- Express.js
- JavaScript (ES Modules)
- PostgreSQL
- Neon PostgreSQL
- Helmet
- REST API architecture

### Frontend
- React
- Vite
- JavaScript
- CSS
- Recharts

### AI Integration
- Groq API
- Large Language Model integration
- AI-powered usage and billing assistant

### Tools and Deployment
- Git and GitHub
- Render (Backend Hosting)
- Vercel (Frontend Hosting)
- Thunder Client (API Testing)
- pgAdmin 4 (Database Management)
- Visual Studio Code

## Features

- **Tenant Registration:** Register organizations and create tenant accounts.
- **API Key Authentication:** Generate API keys and securely store their SHA-256 hashes.
- **Usage Tracking:** Record API requests, endpoints, HTTP methods, and token consumption.
- **Quota Enforcement:** Enforce monthly API call and token limits.
- **Subscription Management:** Support Free and Pro subscription plans.
- **Usage Analytics:** Display API consumption, daily usage trends, and endpoint breakdowns.
- **Simulated Billing:** Calculate subscription charges and usage-based overage charges.
- **MeterFlow Dashboard:** Monitor API usage, token consumption, remaining quotas, and billing information.
- **AI Chatbot:** Use the Groq-powered MeterFlow AI assistant to understand usage statistics, quotas, and billing.
- **PostgreSQL Integration:** Store tenant, subscription, API key, and usage information.
- **Cloud Deployment:** Deploy the backend on Render and frontend on Vercel.

## Application Dashboard

The MeterFlow dashboard provides:

- Total API calls
- Total tokens consumed
- Remaining API quota
- Current subscription plan
- Billing summary
- Daily API usage chart
- Endpoint usage breakdown
- AI chatbot assistance

## Subscription Plans

| Plan | API Calls | Token Limit | Monthly Price |
|---|---:|---:|---:|
| Free | 1,000 | 100,000 | ₹0 |
| Pro | 10,000 | 1,000,000 | ₹499 |

All limits are monthly.

## Simulated Billing

This project implements simulated billing rather than real payment processing.

| Billing Component | Price |
|---|---:|
| Free Plan | ₹0/month |
| Pro Plan | ₹499/month |
| Additional 1,000 API Calls | ₹10 |
| Additional 100,000 Tokens | ₹5 |

The billing service calculates:

- Base subscription price
- API call overage charges
- Token overage charges
- Total billing amount

**Note:** These prices are demonstration values used for the capstone project. No real payments are collected.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check backend service health |
| POST | `/api/tenants/register` | Register a new tenant |
| GET | `/api/tenants/me` | Authenticate tenant and check usage quota |
| GET | `/api/analytics/overview` | Retrieve usage analytics |
| GET | `/api/billing/summary` | Retrieve billing summary |
| POST | `/api/llm/chat` | AI-powered usage and billing assistant, if enabled in the deployed backend |

### Authentication

Protected endpoints require an API key in the HTTP request header.

```http
x-api-key: YOUR_API_KEY
```

Never expose your actual API key in public repositories, screenshots, or documentation.

## Database

The application uses PostgreSQL hosted on Neon.

The database manages:

- Tenants
- API keys
- Subscription plans
- Tenant subscriptions
- API usage records

Sensitive API keys are stored as SHA-256 hashes rather than plaintext values.

## Project Structure

```text
flyrank-capstone-llm-metering-billing/
│
├── database/
│
├── docs/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── scripts/
│
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── app.js
│   └── server.js
│
├── tests/
│
├── .env.example
├── .gitignore
├── BUILDDLOG.md
├── EVIDENCE.md
├── README.md
├── capstone.yaml
├── package.json
└── package-lock.json
```

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/rabbani9826/flyrank-capstone-llm-metering-billing.git
```

### 2. Navigate to the project directory

```bash
cd flyrank-capstone-llm-metering-billing
```

### 3. Install backend dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root using `.env.example`.

Configure the database connection variables supported by your backend:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=your_database_name
DB_USER=your_database_user
DB_PASSWORD=your_database_password

GROQ_API_KEY=your_groq_api_key
```

If your backend uses `DATABASE_URL` instead, configure that variable according to your database connection implementation.

Never commit your `.env` file.

### 5. Start the backend

```bash
npm run dev
```

The backend runs on port 5000 by default.

### 6. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local Vite URL displayed in the terminal.

## Environment Variables

The application may require the following configuration, depending on the enabled features:

| Variable | Purpose |
|---|---|
| `DB_HOST` | PostgreSQL hostname |
| `DB_PORT` | PostgreSQL port |
| `DB_NAME` | Database name |
| `DB_USER` | Database username |
| `DB_PASSWORD` | Database password |
| `DATABASE_URL` | PostgreSQL connection URL, if supported |
| `GROQ_API_KEY` | Groq API authentication |
| `PORT` | Backend server port |
| `NODE_ENV` | Application environment |

Keep all credentials private.

## Testing

The backend API was tested using Thunder Client.

Testing included:

- Successful tenant registration
- API key generation and authentication
- Rejection of unauthenticated requests
- Usage record creation
- API quota enforcement
- HTTP 429 response when API limits are exceeded
- Usage analytics retrieval
- Billing summary calculation
- Backend health check
- AI chatbot integration

Database records were inspected using pgAdmin 4.

## Deployment Architecture

```text
                 User
                  |
                  v
          React + Vite Frontend
               (Vercel)
                  |
                  v
             Express API
               (Render)
                  |
          +-------+-------+
          |               |
          v               v
    Neon PostgreSQL    Groq API
      Database        AI Assistant
```

### Deployment Services

| Service | Responsibility |
|---|---|
| Vercel | Frontend hosting |
| Render | Backend API hosting |
| Neon | PostgreSQL database hosting |
| Groq | AI chatbot integration |
| GitHub | Source code management |

## Security Considerations

- API keys are hashed using SHA-256 before database storage.
- Protected endpoints require API key authentication.
- Helmet is used to add HTTP security headers.
- Database credentials are stored in environment variables.
- `.env` files are excluded from source control.
- The application does not expose database credentials in API responses.

## Future Improvements

- Real payment gateway integration
- Advanced subscription management
- Automated invoice generation
- More detailed usage reports
- Improved quota enforcement under concurrent requests
- Role-based access control
- Additional automated integration tests

## Project Information

| Field | Details |
|---|---|
| Project | LLM Usage Metering & Billing Service |
| Product Name | MeterFlow |
| Program | FlyRank Backend Internship |
| Assignment | Week 8 Capstone |
| Backend Language | JavaScript |
| Database | PostgreSQL |
| AI Provider | Groq |
| Backend Hosting | Render |
| Frontend Hosting | Vercel |

## Author

**Shaik Rabbani**

GitHub: https://github.com/rabbani9826

---

*Developed as part of the FlyRank Backend Internship – Week 8 Capstone Project.*