// ─────────────────────────────────────────────────────────────────────────────
// middleware/auth.js
// Two middleware functions used to protect routes:
//   1. verifyToken  — checks the JWT is valid
//   2. requireAdmin — checks the user has the 'admin' role
// ─────────────────────────────────────────────────────────────────────────────

const jwt = require("jsonwebtoken");

// ── 1. Verify JWT token ───────────────────────────────────────────────────────
function verifyToken(req, res, next) {
  // Token must be in the Authorization header as: "Bearer <token>"
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Access denied. No token provided." });
  }

  const token = authHeader.split(" ")[1];

  try {
    // Decode the token → attach user data to the request
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, email, role }
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token." });
  }
}

// ── 2. Require admin role ─────────────────────────────────────────────────────
// Always use AFTER verifyToken, because req.user must already be set
function requireAdmin(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Forbidden. Admins only." });
  }
  next();
}

module.exports = { verifyToken, requireAdmin };
