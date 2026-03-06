// ─────────────────────────────────────────────────────────────────────────────
// controllers/auth.controller.js
// Handles: Register + Login
// ─────────────────────────────────────────────────────────────────────────────

const bcrypt = require("bcryptjs");
const jwt    = require("jsonwebtoken");
const { pool } = require("../config/db");

// ── POST /api/v1/auth/register ────────────────────────────────────────────────
async function register(req, res) {
  try {
    const { username, email, password } = req.body;

    // Check if email already exists
    const existing = await pool.query(
      "SELECT id FROM users WHERE email = $1 OR username = $2",
      [email.toLowerCase(), username.trim()]
    );

    if (existing.rows.length > 0) {
      return res.status(409).json({ message: "Email or username is already taken." });
    }

    // Hash the password before saving — NEVER store plain text
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save to database
    const result = await pool.query(
      `INSERT INTO users (username, email, password)
       VALUES ($1, $2, $3)
       RETURNING id, username, email, role, created_at`,
      [username.trim(), email.toLowerCase(), hashedPassword]
    );

    const user = result.rows[0];

    // Create JWT token
    const token = generateToken(user);

    return res.status(201).json({
      message: "Account created successfully.",
      token,
      user,
    });
  } catch (err) {
    console.error("Register error:", err.message);
    return res.status(500).json({ message: "Server error. Please try again." });
  }
}

// ── POST /api/v1/auth/login ───────────────────────────────────────────────────
async function login(req, res) {
  try {
    const { email, password } = req.body;

    // Find the user
    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email.toLowerCase()]
    );

    const user = result.rows[0];

    // Don't reveal whether email exists — use a generic message
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    // Compare password with stored hash
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    // Create JWT token
    const token = generateToken(user);

    return res.status(200).json({
      message: "Login successful.",
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Login error:", err.message);
    return res.status(500).json({ message: "Server error. Please try again." });
  }
}

// ── Helper: create a JWT token ────────────────────────────────────────────────
function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role }, // payload
    process.env.JWT_SECRET,                               // secret
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }    // expiry
  );
}

module.exports = { register, login };
