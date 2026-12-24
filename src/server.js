import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import { connectDB, pool } from "./config/db.js";

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        await connectDB();

        const server = app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
        });

        // Graceful shutdown
        process.on("SIGTERM", () => {
            console.log("Shutting down server...");

            server.close(async() => {
                await pool.end();
                process.exit(0);
            });
        });

    } catch (error) {
        console.error("Database connection failed:", error.message);
        await pool.end();
        process.exit(1);
    }
}

startServer();