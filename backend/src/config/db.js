// ─────────────────────────────────────────────────────────────────────────────
// config/db.js
// Connects to Neon PostgreSQL and creates the required tables on first run.
// ─────────────────────────────────────────────────────────────────────────────

const { Pool } = require("pg");

// Pool reuses connections — better than creating a new one on every request
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }, // Neon requires SSL
});

// ── Schema ────────────────────────────────────────────────────────────────────
async function setupDatabase() {
  await pool.query(`

    -- Users table
    CREATE TABLE IF NOT EXISTS users (
      id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
      username   VARCHAR(50) UNIQUE NOT NULL,
      email      VARCHAR(100) UNIQUE NOT NULL,
      password   TEXT        NOT NULL,
      role       VARCHAR(10) NOT NULL DEFAULT 'user'
                             CHECK (role IN ('user', 'admin')),
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    -- Tasks table (belongs to a user)
    CREATE TABLE IF NOT EXISTS tasks (
      id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
      title       VARCHAR(200) NOT NULL,
      description TEXT,
      status      VARCHAR(20) NOT NULL DEFAULT 'pending'
                              CHECK (status IN ('pending', 'in_progress', 'done')),
      owner_id    UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at  TIMESTAMPTZ DEFAULT NOW(),
      updated_at  TIMESTAMPTZ DEFAULT NOW()
    );

  `);

  console.log("✅ Database tables are ready");
}

module.exports = { pool, setupDatabase };
