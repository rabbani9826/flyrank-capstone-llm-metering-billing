import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import { connectDB, pool } from "./config/db.js";

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log(`http://localhost:${PORT}/health`);
        });
    } catch (error) {
        console.error("Database connection failed:", error.message);
        await pool.end();
        process.exit(1);
    }
}

startServer();