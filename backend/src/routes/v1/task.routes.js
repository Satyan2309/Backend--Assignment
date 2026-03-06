// routes/v1/task.routes.js

const express = require("express");
const router  = express.Router();

const { getAllTasks, getTask, createTask, updateTask, deleteTask } = require("../../controllers/task.controller");
const { verifyToken }  = require("../../middleware/auth");
const { validateTask } = require("../../middleware/validate");

// All task routes require a valid JWT
router.use(verifyToken);

// GET    /api/v1/tasks        → get all my tasks
// POST   /api/v1/tasks        → create a task
// GET    /api/v1/tasks/:id    → get one task
// PUT    /api/v1/tasks/:id    → update a task
// DELETE /api/v1/tasks/:id    → delete a task

router.get   ("/",    getAllTasks);
router.post  ("/",    validateTask, createTask);
router.get   ("/:id", getTask);
router.put   ("/:id", updateTask);
router.delete("/:id", deleteTask);

module.exports = router;
