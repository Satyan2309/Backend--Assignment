// ─────────────────────────────────────────────────────────────────────────────
// controllers/task.controller.js
// Full CRUD for Tasks — each user only sees their own tasks.
// ─────────────────────────────────────────────────────────────────────────────

const { pool } = require("../config/db");

// ── GET /api/v1/tasks ─────────────────────────────────────────────────────────
// Returns all tasks belonging to the logged-in user
async function getAllTasks(req, res) {
  try {
    const result = await pool.query(
      "SELECT * FROM tasks WHERE owner_id = $1 ORDER BY created_at DESC",
      [req.user.id]
    );

    return res.status(200).json({
      message: "Tasks retrieved successfully.",
      count: result.rows.length,
      tasks: result.rows,
    });
  } catch (err) {
    console.error("Get tasks error:", err.message);
    return res.status(500).json({ message: "Server error." });
  }
}

// ── GET /api/v1/tasks/:id ─────────────────────────────────────────────────────
// Returns a single task (must belong to logged-in user)
async function getTask(req, res) {
  try {
    const result = await pool.query(
      "SELECT * FROM tasks WHERE id = $1 AND owner_id = $2",
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Task not found." });
    }

    return res.status(200).json({ task: result.rows[0] });
  } catch (err) {
    console.error("Get task error:", err.message);
    return res.status(500).json({ message: "Server error." });
  }
}

// ── POST /api/v1/tasks ────────────────────────────────────────────────────────
// Create a new task for the logged-in user
async function createTask(req, res) {
  try {
    const { title, description, status } = req.body;

    const result = await pool.query(
      `INSERT INTO tasks (title, description, status, owner_id)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        title.trim(),
        description ? description.trim() : null,
        status || "pending",
        req.user.id,
      ]
    );

    return res.status(201).json({
      message: "Task created successfully.",
      task: result.rows[0],
    });
  } catch (err) {
    console.error("Create task error:", err.message);
    return res.status(500).json({ message: "Server error." });
  }
}

// ── PUT /api/v1/tasks/:id ─────────────────────────────────────────────────────
// Update a task (only the owner can update)
async function updateTask(req, res) {
  try {
    const { title, description, status } = req.body;

    // COALESCE keeps the old value if a new one isn't provided
    const result = await pool.query(
      `UPDATE tasks
       SET title       = COALESCE($1, title),
           description = COALESCE($2, description),
           status      = COALESCE($3, status),
           updated_at  = NOW()
       WHERE id = $4 AND owner_id = $5
       RETURNING *`,
      [
        title ? title.trim() : null,
        description ? description.trim() : null,
        status || null,
        req.params.id,
        req.user.id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Task not found." });
    }

    return res.status(200).json({
      message: "Task updated successfully.",
      task: result.rows[0],
    });
  } catch (err) {
    console.error("Update task error:", err.message);
    return res.status(500).json({ message: "Server error." });
  }
}

// ── DELETE /api/v1/tasks/:id ──────────────────────────────────────────────────
// Delete a task (only the owner can delete)
async function deleteTask(req, res) {
  try {
    const result = await pool.query(
      "DELETE FROM tasks WHERE id = $1 AND owner_id = $2",
      [req.params.id, req.user.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Task not found." });
    }

    return res.status(200).json({ message: "Task deleted successfully." });
  } catch (err) {
    console.error("Delete task error:", err.message);
    return res.status(500).json({ message: "Server error." });
  }
}

module.exports = { getAllTasks, getTask, createTask, updateTask, deleteTask };
