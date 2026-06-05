const mongoose = require("mongoose");

const AdmissionSchema = new mongoose.Schema(
  {
    applicationId: { type: String, unique: true },
    // Personal Details
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    dob: { type: Date, required: true },
    gender: { type: String, enum: ["Male", "Female", "Other"], required: true },
    bloodGroup: { type: String },
    email: { type: String, required: true, lowercase: true },
    mobile: { type: String, required: true },
    // Parent Details
    fatherName: { type: String },
    motherName: { type: String },
    parentOccupation: { type: String },
    parentContact: { type: String },
    // Address
    address: { type: String },
    city: { type: String },
    state: { type: String },
    pincode: { type: String },
    // Academic Details
    tenthSchool: { type: String },
    tenthPercentage: { type: Number },
    twelfthSchool: { type: String },
    twelfthPercentage: { type: Number },
    // Course
    course: {
      type: String,
      enum: ["CSE", "IT", "ECE", "EEE", "Mechanical", "Civil", "ME CSE", "AI & DS", "VLSI", "Structural Engineering"],
      required: true,
    },
    // Documents
    photo: { type: String, default: "" },
    tenthMarksheet: { type: String, default: "" },
    twelfthMarksheet: { type: String, default: "" },
    idProof: { type: String, default: "" },
    // Status
    status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reviewNote: { type: String },
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

// Auto-generate Application ID before save
AdmissionSchema.pre("save", async function (next) {
  if (!this.applicationId) {
    const year = new Date().getFullYear();
    const count = await mongoose.model("Admission").countDocuments();
    this.applicationId = `APP${year}${String(count + 1).padStart(4, "0")}`;
  }
  next();
});

module.exports = mongoose.model("Admission", AdmissionSchema);
