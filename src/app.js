import express from "express";
import helmet from "helmet";
import cors from "cors";

import tenantRoutes from "./routes/tenantRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import billingRoutes from "./routes/billingRoutes.js";
import usageRoutes from "./routes/usageRoutes.js";
import llmRoutes from "./routes/llmRoutes.js";

const app = express();

app.use(helmet());

// Allowed frontend origins
const allowedOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    ...(process.env.CLIENT_URL || "")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean)
];

const corsOptions = {
    origin: (origin, callback) => {
        // Allow requests without an Origin header (e.g. Thunder Client)
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error("Origin not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
        "Content-Type",
        "x-api-key",
        "Idempotency-Key"
    ]
};

// CORS MUST be before API routes
app.use(cors(corsOptions));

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
app.use("/api/usage", usageRoutes);
app.use("/api/llm", llmRoutes);

export default app;