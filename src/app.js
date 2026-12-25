import express from "express";
import helmet from "helmet";

import tenantRoutes from "./routes/tenantRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import billingRoutes from "./routes/billingRoutes.js";
import usageRoutes from "./routes/usageRoutes.js";

const app = express();

app.use(helmet());
app.use(express.json());

// Health endpoint
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Usage Metering & Billing Engine is running",
        service: "FlyRank Week 8 Capstone"
    });
});

// Tenant routes
app.use("/api/tenants", tenantRoutes);

// Analytics routes
app.use("/api/analytics", analyticsRoutes);
app.use("/api/billing", billingRoutes);
app.use("/api/usage", usageRoutes);

export default app;