const mongoose = require("mongoose");

const ResultSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
    subject: { type: String, required: true },
    department: { type: String },
    semester: { type: Number, required: true },
    academicYear: { type: String },
    internalMark: { type: Number, default: 0, min: 0, max: 40 },
    externalMark: { type: Number, default: 0, min: 0, max: 60 },
    total: { type: Number, default: 0 },
    grade: { type: String },
    gradePoint: { type: Number },
    result: { type: String, enum: ["Pass", "Fail", "Absent", "Withheld"], default: "Pass" },
  },
  { timestamps: true }
);

// Auto-calculate total, grade, gradePoint before save
ResultSchema.pre("save", function (next) {
  this.total = this.internalMark + this.externalMark;

  if (this.total >= 90) { this.grade = "O"; this.gradePoint = 10; }
  else if (this.total >= 80) { this.grade = "A+"; this.gradePoint = 9; }
  else if (this.total >= 70) { this.grade = "A"; this.gradePoint = 8; }
  else if (this.total >= 60) { this.grade = "B+"; this.gradePoint = 7; }
  else if (this.total >= 50) { this.grade = "B"; this.gradePoint = 6; }
  else if (this.total >= 40) { this.grade = "C"; this.gradePoint = 5; }
  else { this.grade = "F"; this.gradePoint = 0; this.result = "Fail"; }

  next();
});

module.exports = mongoose.model("Result", ResultSchema);
