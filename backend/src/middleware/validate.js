// ─────────────────────────────────────────────────────────────────────────────
// middleware/validate.js
// Simple input validation — returns 400 with a clear message if inputs are bad.
// Called before the controller so the controller always gets clean data.
// ─────────────────────────────────────────────────────────────────────────────

// Validate registration fields
function validateRegister(req, res, next) {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ message: "username, email and password are all required." });
  }

  if (username.trim().length < 3) {
    return res.status(400).json({ message: "Username must be at least 3 characters." });
  }

  // Basic email format check
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: "Please provide a valid email address." });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters." });
  }

  next();
}

// Validate login fields
function validateLogin(req, res, next) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "email and password are required." });
  }

  next();
}

// Validate task creation
function validateTask(req, res, next) {
  const { title } = req.body;

  if (!title || title.trim().length === 0) {
    return res.status(400).json({ message: "Task title is required." });
  }

  if (title.trim().length > 200) {
    return res.status(400).json({ message: "Title cannot exceed 200 characters." });
  }

  // Validate status if provided
  const allowedStatuses = ["pending", "in_progress", "done"];
  if (req.body.status && !allowedStatuses.includes(req.body.status)) {
    return res.status(400).json({
      message: `Status must be one of: ${allowedStatuses.join(", ")}`,
    });
  }

  next();
}

module.exports = { validateRegister, validateLogin, validateTask };
