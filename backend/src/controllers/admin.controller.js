// ─────────────────────────────────────────────────────────────────────────────
// controllers/admin.controller.js
// Admin-only routes: view all users, delete a user, change a user's role.
// These routes are protected by: verifyToken + requireAdmin
// ─────────────────────────────────────────────────────────────────────────────

const { pool } = require("../config/db");

// ── GET /api/v1/admin/users ───────────────────────────────────────────────────
// List every registered user (password excluded)
async function getAllUsers(req, res) {
  try {
    const result = await pool.query(
      "SELECT id, username, email, role, created_at FROM users ORDER BY created_at DESC"
    );

    return res.status(200).json({
      message: "Users retrieved successfully.",
      count: result.rows.length,
      users: result.rows,
    });
  } catch (err) {
    console.error("Get users error:", err.message);
    return res.status(500).json({ message: "Server error." });
  }
}

// ── PATCH /api/v1/admin/users/:id/role ───────────────────────────────────────
// Change a user's role between 'user' and 'admin'
async function updateUserRole(req, res) {
  try {
    const { role } = req.body;

    if (!role || !["user", "admin"].includes(role)) {
      return res.status(400).json({ message: 'role must be "user" or "admin".' });
    }

    // Prevent admin from demoting themselves
    if (req.params.id === req.user.id) {
      return res.status(400).json({ message: "You cannot change your own role." });
    }

    const result = await pool.query(
      "UPDATE users SET role = $1 WHERE id = $2 RETURNING id, username, email, role",
      [role, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.status(200).json({
      message: "User role updated.",
      user: result.rows[0],
    });
  } catch (err) {
    console.error("Update role error:", err.message);
    return res.status(500).json({ message: "Server error." });
  }
}

// ── DELETE /api/v1/admin/users/:id ───────────────────────────────────────────
// Permanently delete a user (and their tasks via CASCADE)
async function deleteUser(req, res) {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ message: "You cannot delete your own account." });
    }

    const result = await pool.query(
      "DELETE FROM users WHERE id = $1",
      [req.params.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.status(200).json({ message: "User deleted successfully." });
  } catch (err) {
    console.error("Delete user error:", err.message);
    return res.status(500).json({ message: "Server error." });
  }
}

module.exports = { getAllUsers, updateUserRole, deleteUser };
