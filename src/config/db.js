import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

const isProduction = process.env.NODE_ENV === "production";

const pool = process.env.DATABASE_URL ?
    new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: {
            rejectUnauthorized: false
        },
        max: 10,
    }) :
    new Pool({
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 5432),
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        max: 10,
    });

export { pool };

export async function connectDB() {
    const client = await pool.connect();

    try {
        const result = await client.query(
            `SELECT NOW() AS current_time,
                    current_database() AS database`
        );

        console.log("PostgreSQL connected successfully!");
        console.log("Database:", result.rows[0].database);
        console.log("Time:", result.rows[0].current_time);
    } finally {
        client.release();
    }
}