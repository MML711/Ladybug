// Creates the local database named in .env (if it doesn't exist yet) and
// applies db/schema.sql to it. Safe to run more than once.
//
// Usage, from the API folder:  npm run db:setup

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { PG_USER, PG_PASSWORD, PG_HOST, PG_PORT, PG_DATABASE } = process.env;

const schemaPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "schema.sql"
);

const connection = {
  user: PG_USER,
  password: PG_PASSWORD,
  host: PG_HOST,
  port: PG_PORT,
};

async function createDatabaseIfMissing() {
  // Connect to the default "postgres" database, since ours may not exist yet.
  const client = new pg.Client({ ...connection, database: "postgres" });
  await client.connect();

  try {
    const { rowCount } = await client.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [PG_DATABASE]
    );

    if (rowCount === 0) {
      // A database name can't be a query parameter, so quote it as an identifier.
      await client.query(`CREATE DATABASE ${client.escapeIdentifier(PG_DATABASE)}`);
      console.log(`Created database "${PG_DATABASE}".`);
    } else {
      console.log(`Database "${PG_DATABASE}" already exists.`);
    }
  } finally {
    await client.end();
  }
}

async function applySchema() {
  const client = new pg.Client({ ...connection, database: PG_DATABASE });
  await client.connect();

  try {
    await client.query(fs.readFileSync(schemaPath, "utf8"));
    console.log("Schema applied. The database is ready.");
  } finally {
    await client.end();
  }
}

async function main() {
  const missing = ["PG_USER", "PG_PASSWORD", "PG_HOST", "PG_PORT", "PG_DATABASE"]
    .filter((name) => !process.env[name]);

  if (missing.length > 0) {
    console.error(
      `Missing ${missing.join(", ")} in API/.env. ` +
        "Copy .env.example to .env and fill in your PostgreSQL details."
    );
    process.exit(1);
  }

  try {
    await createDatabaseIfMissing();
    await applySchema();
  } catch (err) {
    console.error(`Database setup failed: ${err.message}`);
    if (err.code === "28P01") {
      console.error("Check PG_USER and PG_PASSWORD in API/.env.");
    } else if (err.code === "ECONNREFUSED") {
      console.error(
        `Nothing is listening on ${PG_HOST}:${PG_PORT}. Is PostgreSQL running?`
      );
    }
    process.exit(1);
  }
}

main();
