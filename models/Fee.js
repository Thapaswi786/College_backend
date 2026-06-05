const mongoose = require("mongoose");

const FeeSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    semester: { type: Number, required: true },
    academicYear: { type: String, required: true },
    feeType: { type: String, enum: ["Tuition", "Hostel", "Exam", "Library", "Other"], default: "Tuition" },
    amount: { type: Number, required: true },
    paidAmount: { type: Number, default: 0 },
    dueAmount: { type: Number, default: 0 },
    status: { type: String, enum: ["Paid", "Pending", "Partial"], default: "Pending" },
    dueDate: { type: Date },
    paidDate: { type: Date },
    transactionId: { type: String },
    paymentMode: { type: String, enum: ["Online", "Cash", "DD", "Cheque"], default: "Online" },
    remarks: { type: String },
  },
  { timestamps: true }
);

FeeSchema.pre("save", function (next) {
  this.dueAmount = this.amount - this.paidAmount;
  if (this.paidAmount >= this.amount) this.status = "Paid";
  else if (this.paidAmount > 0) this.status = "Partial";
  else this.status = "Pending";
  next();
});

module.exports = mongoose.model("Fee", FeeSchema);
