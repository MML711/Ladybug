import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

const devConfig = {
  user: process.env.PG_USER,
  host: process.env.PG_HOST,
  database: process.env.PG_DATABASE,
  password: process.env.PG_PASSWORD,
  port: process.env.PG_PORT,
};

const proConfig = {
  connectionString: process.env.DATABASE_URL, // Deployment Internal Database URL
  ssl: {
    rejectUnauthorized: false,
  },
};

const pool = new Pool({
  ...(process.env.NODE_ENV === "production" ? proConfig : devConfig),
  max: 20,
  // If every connection is busy, fail the request after 5 seconds
  // instead of waiting forever.
  connectionTimeoutMillis: 5000,
});

// An idle connection can drop, for example when the database restarts.
// The pool discards it and opens a new one when needed, so just log it.
pool.on("error", (err) => {
  console.error("Idle database connection error:", err.message);
});

export default pool;
