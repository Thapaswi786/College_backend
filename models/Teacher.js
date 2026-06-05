const mongoose = require("mongoose");

const TeacherSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    employeeId: { type: String, required: true, unique: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true },
    mobileNumber: { type: String },
    department: { type: String, required: true },
    designation: { type: String, default: "Assistant Professor" },
    subjects: [{ type: String }],
    qualification: { type: String },
    experience: { type: Number, default: 0 },
    joiningDate: { type: Date },
    photo: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Teacher", TeacherSchema);
