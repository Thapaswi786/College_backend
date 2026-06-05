const User = require("../models/User");
const Student = require("../models/Student");
const Teacher = require("../models/Teacher");
const Admission = require("../models/Admission");
const Attendance = require("../models/Attendance");
const Fee = require("../models/Fee");
const Result = require("../models/Result");
const Notification = require("../models/Notification");
const Department = require("../models/Department");
const bcrypt = require("bcryptjs");

// @route GET /api/admin/dashboard
exports.getDashboard = async (req, res, next) => {
  try {
    const [totalStudents, totalTeachers, totalAdmissions, pendingAdmissions,
      totalFees, paidFees, totalDepts] = await Promise.all([
      Student.countDocuments({ isActive: true }),
      Teacher.countDocuments({ isActive: true }),
      Admission.countDocuments(),
      Admission.countDocuments({ status: "Pending" }),
      Fee.aggregate([{ $group: { _id: null, total: { $sum: "$amount" } } }]),
      Fee.aggregate([{ $match: { status: "Paid" } }, { $group: { _id: null, total: { $sum: "$paidAmount" } } }]),
      Department.countDocuments(),
    ]);

    // Attendance percentage
    const attendanceStats = await Attendance.aggregate([
      { $group: { _id: null, total: { $sum: 1 }, present: { $sum: { $cond: [{ $eq: ["$status", "Present"] }, 1, 0] } } } }
    ]);
    const attendancePercentage = attendanceStats.length
      ? ((attendanceStats[0].present / attendanceStats[0].total) * 100).toFixed(1)
      : 0;

    // Monthly admissions for chart
    const monthlyAdmissions = await Admission.aggregate([
      { $group: { _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } }, count: { $sum: 1 } } },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
      { $limit: 12 }
    ]);

    // Department strength
    const deptStrength = await Student.aggregate([
      { $group: { _id: "$department", count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Monthly fee collection
    const monthlyFees = await Fee.aggregate([
      { $match: { status: { $in: ["Paid", "Partial"] } } },
      { $group: { _id: { year: { $year: "$updatedAt" }, month: { $month: "$updatedAt" } }, collected: { $sum: "$paidAmount" } } },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
      { $limit: 12 }
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          totalStudents,
          totalTeachers,
          totalAdmissions,
          pendingAdmissions,
          totalDepartments: totalDepts,
          totalFeeAmount: totalFees[0]?.total || 0,
          collectedFees: paidFees[0]?.total || 0,
          attendancePercentage: parseFloat(attendancePercentage),
        },
        charts: { monthlyAdmissions, deptStrength, monthlyFees },
      },
    });
  } catch (err) { next(err); }
};

// ─── ADMISSIONS ────────────────────────────────────────────────────────────────
exports.getAllAdmissions = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20, search } = req.query;
    const query = {};
    if (status) query.status = status;
    if (search) query.$or = [
      { firstName: new RegExp(search, "i") }, { lastName: new RegExp(search, "i") },
      { email: new RegExp(search, "i") }, { applicationId: new RegExp(search, "i") }
    ];
    const admissions = await Admission.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    const total = await Admission.countDocuments(query);
    res.json({ success: true, count: admissions.length, total, data: admissions });
  } catch (err) { next(err); }
};

exports.approveAdmission = async (req, res, next) => {
  try {
    const admission = await Admission.findById(req.params.id);
    if (!admission) return res.status(404).json({ success: false, message: "Admission not found" });

    admission.status = "Approved";
    admission.reviewedBy = req.user._id;
    admission.reviewNote = req.body.note || "";
    admission.reviewedAt = Date.now();
    await admission.save();

    // Create user account for student
    const rollNumber = `HU${new Date().getFullYear()}${String(await Student.countDocuments() + 1).padStart(4, "0")}`;
    const tempPassword = `Hogwarts@${rollNumber.slice(-4)}`;

    const user = await User.create({
      fullName: `${admission.firstName} ${admission.lastName}`,
      email: admission.email,
      mobileNumber: admission.mobile,
      password: tempPassword,
      rollNumber,
      department: admission.course,
      role: "student",
    });

    await Student.create({
      user: user._id,
      rollNumber,
      fullName: `${admission.firstName} ${admission.lastName}`,
      email: admission.email,
      mobileNumber: admission.mobile,
      department: admission.course,
      admissionYear: new Date().getFullYear(),
      dob: admission.dob,
      gender: admission.gender,
      bloodGroup: admission.bloodGroup,
      photo: admission.photo,
      admissionId: admission._id,
    });

    res.json({ success: true, message: "Admission approved & student account created", data: admission, rollNumber, tempPassword });
  } catch (err) { next(err); }
};

exports.rejectAdmission = async (req, res, next) => {
  try {
    const admission = await Admission.findByIdAndUpdate(
      req.params.id,
      { status: "Rejected", reviewedBy: req.user._id, reviewNote: req.body.note || "", reviewedAt: Date.now() },
      { new: true }
    );
    if (!admission) return res.status(404).json({ success: false, message: "Admission not found" });
    res.json({ success: true, message: "Admission rejected", data: admission });
  } catch (err) { next(err); }
};

// ─── TEACHERS ──────────────────────────────────────────────────────────────────
exports.getAllTeachers = async (req, res, next) => {
  try {
    const teachers = await Teacher.find().populate("user", "email isActive lastLogin");
    res.json({ success: true, count: teachers.length, data: teachers });
  } catch (err) { next(err); }
};

exports.addTeacher = async (req, res, next) => {
  try {
    const { fullName, email, mobileNumber, department, designation, subjects, qualification, experience, joiningDate } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ success: false, message: "Email already in use" });

    const employeeId = `EMP${new Date().getFullYear()}${String(await Teacher.countDocuments() + 1).padStart(4, "0")}`;
    const tempPassword = `Teacher@${employeeId.slice(-4)}`;

    const user = await User.create({ fullName, email, mobileNumber, password: tempPassword, role: "teacher", department });
    const teacher = await Teacher.create({ user: user._id, employeeId, fullName, email, mobileNumber, department, designation, subjects, qualification, experience, joiningDate });

    res.status(201).json({ success: true, data: teacher, employeeId, tempPassword });
  } catch (err) { next(err); }
};

exports.updateTeacher = async (req, res, next) => {
  try {
    const teacher = await Teacher.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!teacher) return res.status(404).json({ success: false, message: "Teacher not found" });
    res.json({ success: true, data: teacher });
  } catch (err) { next(err); }
};

exports.deleteTeacher = async (req, res, next) => {
  try {
    const teacher = await Teacher.findById(req.params.id);
    if (!teacher) return res.status(404).json({ success: false, message: "Teacher not found" });
    await User.findByIdAndUpdate(teacher.user, { isActive: false });
    teacher.isActive = false;
    await teacher.save();
    res.json({ success: true, message: "Teacher deactivated" });
  } catch (err) { next(err); }
};

// ─── STUDENTS ──────────────────────────────────────────────────────────────────
exports.getAllStudents = async (req, res, next) => {
  try {
    const { dept, search, page = 1, limit = 20 } = req.query;
    const query = { isActive: true };
    if (dept) query.department = dept;
    if (search) query.$or = [{ fullName: new RegExp(search, "i") }, { rollNumber: new RegExp(search, "i") }, { email: new RegExp(search, "i") }];
    const students = await Student.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(parseInt(limit));
    const total = await Student.countDocuments(query);
    res.json({ success: true, count: students.length, total, data: students });
  } catch (err) { next(err); }
};

// ─── DEPARTMENTS ───────────────────────────────────────────────────────────────
exports.getDepartments = async (req, res, next) => {
  try {
    const depts = await Department.find().populate("hod", "fullName");
    res.json({ success: true, data: depts });
  } catch (err) { next(err); }
};

exports.addDepartment = async (req, res, next) => {
  try {
    const dept = await Department.create(req.body);
    res.status(201).json({ success: true, data: dept });
  } catch (err) { next(err); }
};

exports.updateDepartment = async (req, res, next) => {
  try {
    const dept = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!dept) return res.status(404).json({ success: false, message: "Department not found" });
    res.json({ success: true, data: dept });
  } catch (err) { next(err); }
};

// ─── NOTIFICATIONS ─────────────────────────────────────────────────────────────
exports.createNotification = async (req, res, next) => {
  try {
    const notif = await Notification.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, data: notif });
  } catch (err) { next(err); }
};

exports.getNotifications = async (req, res, next) => {
  try {
    const notifs = await Notification.find().sort({ createdAt: -1 }).limit(50);
    res.json({ success: true, data: notifs });
  } catch (err) { next(err); }
};
