
const router = require("express").Router();
const protect = require("../middleware/auth");
const User = require("../models/User");

// Get all students
router.get("/students", protect(["admin"]), async (req, res) => {
  try {
    const students = await User.find({ role: "student" });
    res.json(students);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all teachers
router.get("/teachers", protect(["admin"]), async (req, res) => {
  try {
    const teachers = await User.find({ role: "teacher" });
    res.json(teachers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
