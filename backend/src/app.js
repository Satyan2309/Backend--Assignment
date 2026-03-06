// ─────────────────────────────────────────────────────────────────────────────
// app.js  —  Entry point
// Sets up Express, loads routes, connects to Neon DB, starts the server.
// ─────────────────────────────────────────────────────────────────────────────

require("dotenv").config();

const express = require("express");
const cors    = require("cors");

const { setupDatabase } = require("./config/db");
const authRoutes  = require("./routes/v1/auth.routes");
const taskRoutes  = require("./routes/v1/task.routes");
const adminRoutes = require("./routes/v1/admin.routes");

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || "*" }));
app.use(express.json()); // parse JSON request bodies

// ── Routes ── /api/v1/... ─────────────────────────────────────────────────────
app.get("/",                    (req, res) => res.json({ message: "API is running ✅" }));
app.use("/api/v1/auth",         authRoutes);
app.use("/api/v1/tasks",        taskRoutes);
app.use("/api/v1/admin",        adminRoutes);

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.method} ${req.path} not found.` });
});

// ── Global error handler ──────────────────────────────────────────────────────
// Catches any unexpected errors that reach here
app.use((err, req, res, next) => {
  console.error("Unexpected error:", err.message);
  res.status(500).json({ message: "Something went wrong on the server." });
});

// ── Start server after DB is ready ───────────────────────────────────────────
setupDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
      console.log(`📋 API base URL:  http://localhost:${PORT}/api/v1`);
    });
  })
  .catch((err) => {
    console.error("❌ Failed to connect to database:", err.message);
    console.error("   → Check your DATABASE_URL in .env");
    process.exit(1);
  });
