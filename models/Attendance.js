const mongoose = require("mongoose");

const AttendanceSchema = new mongoose.Schema({
  course:   { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  date:     { type: Date, default: Date.now },
  markedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  records: [{
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    status:  { type: String, enum: ["present", "absent", "late"], default: "absent" }
  }]
}, { timestamps: true });

module.exports = mongoose.model("Attendance", AttendanceSchema);