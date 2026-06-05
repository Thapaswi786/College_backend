const mongoose = require("mongoose");

const StudentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    rollNumber: { type: String, required: true, unique: true, trim: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true },
    mobileNumber: { type: String },
    department: {
      type: String,
      enum: ["CSE", "IT", "ECE", "EEE", "Mechanical", "Civil", "ME CSE", "AI & DS", "VLSI", "Structural Engineering"],
      required: true,
    },
    semester: { type: Number, default: 1 },
    batch: { type: String }, // e.g., "2023-2027"
    admissionYear: { type: Number },
    dob: { type: Date },
    gender: { type: String, enum: ["Male", "Female", "Other"] },
    bloodGroup: { type: String },
    address: { type: String },
    city: { type: String },
    state: { type: String },
    pincode: { type: String },
    parentName: { type: String },
    parentContact: { type: String },
    photo: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
    admissionId: { type: mongoose.Schema.Types.ObjectId, ref: "Admission" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Student", StudentSchema);
