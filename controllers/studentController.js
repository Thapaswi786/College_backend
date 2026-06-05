const Student = require("../models/Student");
const Attendance = require("../models/Attendance");
const Result = require("../models/Result");
const Fee = require("../models/Fee");
const Assignment = require("../models/Assignment");
const Notification = require("../models/Notification");

// Helper: get student doc from logged in user
const getStudentByUser = async (userId) => {
  const student = await Student.findOne({ user: userId });
  if (!student) throw { statusCode: 404, message: "Student profile not found" };
  return student;
};

// @route GET /api/student/profile
exports.getProfile = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id }).populate("user", "email lastLogin");
    if (!student) return res.status(404).json({ success: false, message: "Profile not found" });
    res.json({ success: true, data: student });
  } catch (err) { next(err); }
};

// @route GET /api/student/attendance
exports.getAttendance = async (req, res, next) => {
  try {
    const student = await getStudentByUser(req.user._id);
    const { subject, month } = req.query;
    const query = { student: student._id };
    if (subject) query.subject = subject;
    if (month) {
      const start = new Date(new Date().getFullYear(), parseInt(month) - 1, 1);
      const end = new Date(new Date().getFullYear(), parseInt(month), 1);
      query.date = { $gte: start, $lt: end };
    }
    const attendance = await Attendance.find(query).sort({ date: -1 });

    // Summary per subject
    const summary = await Attendance.aggregate([
      { $match: { student: student._id } },
      { $group: { _id: "$subject", total: { $sum: 1 }, present: { $sum: { $cond: [{ $eq: ["$status", "Present"] }, 1, 0] } } } },
      { $project: { subject: "$_id", total: 1, present: 1, percentage: { $multiply: [{ $divide: ["$present", "$total"] }, 100] } } }
    ]);

    res.json({ success: true, data: attendance, summary });
  } catch (err) { next(err); }
};

// @route GET /api/student/results
exports.getResults = async (req, res, next) => {
  try {
    const student = await getStudentByUser(req.user._id);
    const results = await Result.find({ student: student._id }).sort({ semester: -1 });

    // GPA calculation per semester
    const semesterGPA = await Result.aggregate([
      { $match: { student: student._id } },
      { $group: { _id: "$semester", avgGPA: { $avg: "$gradePoint" }, subjects: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    res.json({ success: true, data: results, semesterGPA });
  } catch (err) { next(err); }
};

// @route GET /api/student/fees
exports.getFees = async (req, res, next) => {
  try {
    const student = await getStudentByUser(req.user._id);
    const fees = await Fee.find({ student: student._id }).sort({ createdAt: -1 });
    const totalDue = fees.filter(f => f.status !== "Paid").reduce((sum, f) => sum + f.dueAmount, 0);
    const totalPaid = fees.filter(f => f.status === "Paid").reduce((sum, f) => sum + f.paidAmount, 0);
    res.json({ success: true, data: fees, totalDue, totalPaid });
  } catch (err) { next(err); }
};

// @route GET /api/student/assignments
exports.getAssignments = async (req, res, next) => {
  try {
    const student = await getStudentByUser(req.user._id);
    const assignments = await Assignment.find({
      department: student.department,
      semester: student.semester,
      isActive: true,
    }).sort({ dueDate: 1 });
    res.json({ success: true, data: assignments });
  } catch (err) { next(err); }
};

// @route GET /api/student/notifications
exports.getNotifications = async (req, res, next) => {
  try {
    const student = await getStudentByUser(req.user._id);
    const notifications = await Notification.find({
      isActive: true,
      $or: [
        { targetRole: "all" }, { targetRole: "student" },
        { $and: [{ targetDepartment: { $ne: "all" } }, { targetDepartment: student.department }] }
      ],
    }).sort({ createdAt: -1 }).limit(30);
    res.json({ success: true, data: notifications });
  } catch (err) { next(err); }
};

// @route GET /api/student/courses
exports.getCourses = async (req, res, next) => {
  try {
    const student = await getStudentByUser(req.user._id);
    const courseMap = {
      CSE: ["Data Structures", "Algorithms", "DBMS", "OS", "Computer Networks", "Web Technologies"],
      IT: ["Information Security", "Cloud Computing", "IoT", "Mobile Computing", "Data Mining"],
      ECE: ["Digital Electronics", "Signals & Systems", "VLSI Design", "Microprocessors", "Communication Systems"],
      EEE: ["Power Systems", "Electric Machines", "Control Systems", "Power Electronics"],
      Mechanical: ["Engineering Mechanics", "Thermodynamics", "Fluid Mechanics", "Manufacturing"],
      Civil: ["Structural Analysis", "Soil Mechanics", "Surveying", "Transportation Engineering"],
    };
    const courses = courseMap[student.department] || [];
    res.json({ success: true, department: student.department, semester: student.semester, courses });
  } catch (err) { next(err); }
};

// @route GET /api/student/library
exports.getLibrary = async (req, res, next) => {
  try {
    // Static library data (can be extended with a Library model)
    const books = [
      { title: "Introduction to Algorithms", author: "Cormen et al.", status: "Available" },
      { title: "Clean Code", author: "Robert C. Martin", status: "Borrowed" },
      { title: "Design Patterns", author: "Gang of Four", status: "Available" },
      { title: "The Pragmatic Programmer", author: "Hunt & Thomas", status: "Available" },
    ];
    res.json({ success: true, data: books });
  } catch (err) { next(err); }
};
