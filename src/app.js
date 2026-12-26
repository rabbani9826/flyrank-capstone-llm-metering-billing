import express from "express";
import helmet from "helmet";
import cors from "cors";

import tenantRoutes from "./routes/tenantRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import billingRoutes from "./routes/billingRoutes.js";
import llmRoutes from "./routes/llmRoutes.js";
import usageRoutes from "./routes/usageRoutes.js";

const app = express();

const allowedOrigins = [
    "http://localhost:5173",
    "https://flyrank-capstone-llm-metering-billi.vercel.app"
];

app.use(cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: [
        "Content-Type",
        "x-api-key",
        "Idempotency-Key"
    ]
}));

app.use(helmet());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Usage Metering & Billing Engine is running",
        service: "FlyRank Week 8 Capstone"
    });
});

app.use("/api/tenants", tenantRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/billing", billingRoutes);
app.use("/api/llm", llmRoutes);
app.use("/api/usage", usageRoutes);

export default app;