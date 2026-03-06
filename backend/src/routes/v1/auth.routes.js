// routes/v1/auth.routes.js

const express = require("express");
const router  = express.Router();

const { register, login }              = require("../../controllers/auth.controller");
const { validateRegister, validateLogin } = require("../../middleware/validate");

// POST /api/v1/auth/register
router.post("/register", validateRegister, register);

// POST /api/v1/auth/login
router.post("/login", validateLogin, login);

module.exports = router;
