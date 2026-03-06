// routes/v1/admin.routes.js

const express = require("express");
const router  = express.Router();

const { getAllUsers, updateUserRole, deleteUser } = require("../../controllers/admin.controller");
const { verifyToken, requireAdmin } = require("../../middleware/auth");

// All admin routes require: valid JWT + admin role
router.use(verifyToken, requireAdmin);

// GET    /api/v1/admin/users              → list all users
// PATCH  /api/v1/admin/users/:id/role     → change user role
// DELETE /api/v1/admin/users/:id          → delete a user

router.get   ("/users",           getAllUsers);
router.patch ("/users/:id/role",  updateUserRole);
router.delete("/users/:id",       deleteUser);

module.exports = router;
