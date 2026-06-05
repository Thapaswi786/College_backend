const mongoose = require("mongoose");

const AssignmentSchema = new mongoose.Schema(
  {
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher", required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String },
    subject: { type: String, required: true },
    department: { type: String, required: true },
    semester: { type: Number },
    dueDate: { type: Date, required: true },
    maxMarks: { type: Number, default: 10 },
    file: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Assignment", AssignmentSchema);
