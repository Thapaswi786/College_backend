const mongoose = require("mongoose");

const DepartmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    code: { type: String, required: true, unique: true, uppercase: true },
    type: { type: String, enum: ["UG", "PG"], default: "UG" },
    hod: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
    description: { type: String },
    establishedYear: { type: Number },
    totalSeats: { type: Number, default: 60 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Department", DepartmentSchema);
