
const router = require("express").Router();
const protect = require("../middleware/auth");
const Course = require("../models/Course");

// Add course
router.post("/add", protect(["admin"]), async (req, res) => {
  try {
    const { name, code, department, semester, schedule } = req.body;
    const existing = await Course.findOne({ code });
    if (existing) return res.status(400).json({ msg: "Course code already exists" });

    const course = await Course.create({ name, code, department, semester, schedule });
    res.status(201).json({ msg: "Course added successfully!", course });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all courses
router.get("/", protect(), async (req, res) => {
  try {
    const courses = await Course.find().populate("teacher", "name email");
    res.json(courses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
// Get students in a course
router.get("/:courseId/students", protect(), async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId)
      .populate("students", "name rollNo email");
    if (!course) return res.status(404).json({ msg: "Course not found" });
    res.json(course.students);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// Enroll student in a course
router.post("/:courseId/enroll", protect(["admin"]), async (req, res) => {
  try {
    const { studentId } = req.body;
    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ msg: "Course not found" });

    if (course.students.includes(studentId)) {
      return res.status(400).json({ msg: "Student already enrolled" });
    }

    course.students.push(studentId);
    await course.save();
    res.json({ msg: "Student enrolled successfully!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
