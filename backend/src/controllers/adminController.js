const { pool } = require('../config/db');

// GET /api/v1/admin/users — list all users
async function getAllUsers(req, res) {
  const { rows } = await pool.query(
    'SELECT id, username, email, role, created_at FROM users ORDER BY created_at DESC'
  );
  res.json({ users: rows });
}

// DELETE /api/v1/admin/users/:id — delete a user
async function deleteUser(req, res) {
  if (req.params.id === req.user.id) {
    return res.status(400).json({ message: 'You cannot delete yourself' });
  }

  const { rowCount } = await pool.query(
    'DELETE FROM users WHERE id = $1',
    [req.params.id]
  );

  if (rowCount === 0) return res.status(404).json({ message: 'User not found' });
  res.json({ message: 'User deleted' });
}

// PATCH /api/v1/admin/users/:id/role — change a user's role
async function changeRole(req, res) {
  const { role } = req.body;

  if (!['user', 'admin'].includes(role)) {
    return res.status(400).json({ message: 'role must be "user" or "admin"' });
  }

  const { rows } = await pool.query(
    'UPDATE users SET role = $1 WHERE id = $2 RETURNING id, username, email, role',
    [role, req.params.id]
  );

  if (!rows[0]) return res.status(404).json({ message: 'User not found' });
  res.json({ message: 'Role updated', user: rows[0] });
}

module.exports = { getAllUsers, deleteUser, changeRole };
