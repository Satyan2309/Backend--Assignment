const { pool } = require('../config/db');

// GET /api/v1/tasks — get all tasks owned by logged-in user
async function getAllTasks(req, res) {
  const { rows } = await pool.query(
    'SELECT * FROM tasks WHERE owner_id = $1 ORDER BY created_at DESC',
    [req.user.id]
  );
  res.json({ tasks: rows });
}

// GET /api/v1/tasks/:id
async function getTask(req, res) {
  const { rows } = await pool.query(
    'SELECT * FROM tasks WHERE id = $1 AND owner_id = $2',
    [req.params.id, req.user.id]
  );

  if (!rows[0]) return res.status(404).json({ message: 'Task not found' });
  res.json({ task: rows[0] });
}

// POST /api/v1/tasks
async function createTask(req, res) {
  const { title, description, status } = req.body;

  if (!title) {
    return res.status(400).json({ message: 'title is required' });
  }

  const { rows } = await pool.query(
    `INSERT INTO tasks (title, description, status, owner_id)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [title.trim(), description || null, status || 'pending', req.user.id]
  );

  res.status(201).json({ message: 'Task created', task: rows[0] });
}

// PUT /api/v1/tasks/:id
async function updateTask(req, res) {
  const { title, description, status } = req.body;

  // Only update task that belongs to this user
  const { rows } = await pool.query(
    `UPDATE tasks
     SET title = COALESCE($1, title),
         description = COALESCE($2, description),
         status = COALESCE($3, status),
         updated_at = NOW()
     WHERE id = $4 AND owner_id = $5
     RETURNING *`,
    [title || null, description || null, status || null, req.params.id, req.user.id]
  );

  if (!rows[0]) return res.status(404).json({ message: 'Task not found' });
  res.json({ message: 'Task updated', task: rows[0] });
}

// DELETE /api/v1/tasks/:id
async function deleteTask(req, res) {
  const { rowCount } = await pool.query(
    'DELETE FROM tasks WHERE id = $1 AND owner_id = $2',
    [req.params.id, req.user.id]
  );

  if (rowCount === 0) return res.status(404).json({ message: 'Task not found' });
  res.json({ message: 'Task deleted' });
}

module.exports = { getAllTasks, getTask, createTask, updateTask, deleteTask };
