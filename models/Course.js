const mongoose = require("mongoose");

const CourseSchema = new mongoose.Schema({
  name:       { type: String, required: true },
  code:       { type: String, required: true, unique: true },
  teacher:    { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  students:   [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  department: { type: String },
  semester:   { type: Number },
  schedule: {
    days: [String],
    time: String
  }
}, { timestamps: true });

module.exports = mongoose.model("Course", CourseSchema);