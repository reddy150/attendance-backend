const router = require("express").Router();
const protect = require("../middleware/auth");
const Attendance = require("../models/Attendance");

// Mark attendance (teacher/admin only)
router.post("/mark", protect(["teacher", "admin"]), async (req, res) => {
  try {
    const { courseId, date, records } = req.body;
    
    // Check if already marked
    const existing = await Attendance.findOne({ 
      course: courseId, 
      date: new Date(date) 
    });
    if (existing) {
      return res.status(400).json({ msg: "Attendance already marked for this date" });
    }

    const attendance = await Attendance.create({
      course: courseId, 
      date, 
      records, 
      markedBy: req.user.id
    });
    
    res.status(201).json({ msg: "Attendance marked successfully!", attendance });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get attendance by course
router.get("/course/:courseId", protect(["teacher", "admin"]), async (req, res) => {
  try {
    const records = await Attendance.find({ course: req.params.courseId })
      .populate("records.student", "name rollNo");
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get student attendance summary
router.get("/student/:studentId", protect(), async (req, res) => {
  try {
    const all = await Attendance.find({ "records.student": req.params.studentId })
      .populate("course", "name code");

    const summary = {};
    all.forEach(session => {
      const courseId = session.course._id.toString();
      if (!summary[courseId]) {
        summary[courseId] = { course: session.course, total: 0, present: 0 };
      }
      const record = session.records.find(
        r => r.student.toString() === req.params.studentId
      );
      if (record) {
        summary[courseId].total++;
        if (record.status === "present") summary[courseId].present++;
      }
    });

    const result = Object.values(summary).map(s => ({
      ...s,
      percentage: ((s.present / s.total) * 100).toFixed(1)
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
// Get monthly attendance for a student
router.get("/monthly/:studentId", protect(), async (req, res) => {
  try {
    const { month, year } = req.query;
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const records = await Attendance.find({
      "records.student": req.params.studentId,
      date: { $gte: startDate, $lte: endDate }
    }).populate("course", "name code");

    const result = [];
    records.forEach(session => {
      const record = session.records.find(
        r => r.student.toString() === req.params.studentId
      );
      if (record) {
        result.push({
          date: session.date,
          status: record.status,
          courseName: session.course.name
        });
      }
    });

    result.sort((a, b) => new Date(a.date) - new Date(b.date));
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});