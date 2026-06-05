const mongoose = require("mongoose");

const NotificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true },
    type: { type: String, enum: ["General", "Exam", "Fee", "Assignment", "Holiday", "Result", "Admission"], default: "General" },
    targetRole: { type: String, enum: ["all", "student", "teacher", "admin"], default: "all" },
    targetDepartment: { type: String, default: "all" },
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notification", NotificationSchema);
