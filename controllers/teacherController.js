const Teacher = require("../models/Teacher");
const Student = require("../models/Student");
const Attendance = require("../models/Attendance");
const Result = require("../models/Result");
const Assignment = require("../models/Assignment");

const getTeacherByUser = async (userId) => {
  const teacher = await Teacher.findOne({ user: userId });
  if (!teacher) throw { statusCode: 404, message: "Teacher profile not found" };
  return teacher;
};

// @route GET /api/teacher/profile
exports.getProfile = async (req, res, next) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user._id }).populate("user", "email lastLogin");
    if (!teacher) return res.status(404).json({ success: false, message: "Profile not found" });
    res.json({ success: true, data: teacher });
  } catch (err) { next(err); }
};

// @route GET /api/teacher/students
exports.getStudents = async (req, res, next) => {
  try {
    const teacher = await getTeacherByUser(req.user._id);
    const { semester } = req.query;
    const query = { department: teacher.department, isActive: true };
    if (semester) query.semester = parseInt(semester);
    const students = await Student.find(query).sort({ rollNumber: 1 });
    res.json({ success: true, count: students.length, data: students });
  } catch (err) { next(err); }
};

// @route POST /api/teacher/attendance
exports.markAttendance = async (req, res, next) => {
  try {
    const teacher = await getTeacherByUser(req.user._id);
    const { subject, date, attendanceList } = req.body;
    // attendanceList: [{ studentId, status }]

    const operations = attendanceList.map((item) => ({
      updateOne: {
        filter: { student: item.studentId, subject, date: new Date(date) },
        update: { $set: { student: item.studentId, teacher: teacher._id, subject, date: new Date(date), status: item.status, department: teacher.department } },
        upsert: true,
      },
    }));

    await Attendance.bulkWrite(operations);
    res.json({ success: true, message: `Attendance marked for ${attendanceList.length} students` });
  } catch (err) { next(err); }
};

// @route POST /api/teacher/marks
exports.uploadMarks = async (req, res, next) => {
  try {
    const teacher = await getTeacherByUser(req.user._id);
    const { subject, semester, academicYear, marksList } = req.body;
    // marksList: [{ studentId, internalMark, externalMark }]

    const operations = marksList.map((item) => ({
      updateOne: {
        filter: { student: item.studentId, subject, semester },
        update: { $set: { student: item.studentId, teacher: teacher._id, subject, semester, academicYear, internalMark: item.internalMark, externalMark: item.externalMark, department: teacher.department } },
        upsert: true,
      },
    }));

    await Result.bulkWrite(operations);

    // Re-calc grades by fetching and saving each result
    const results = await Result.find({ subject, semester, teacher: teacher._id });
    for (const r of results) { await r.save(); }

    res.json({ success: true, message: `Marks uploaded for ${marksList.length} students` });
  } catch (err) { next(err); }
};

// @route POST /api/teacher/assignments
exports.createAssignment = async (req, res, next) => {
  try {
    const teacher = await getTeacherByUser(req.user._id);
    const assignment = await Assignment.create({ ...req.body, teacher: teacher._id, department: teacher.department });
    res.status(201).json({ success: true, data: assignment });
  } catch (err) { next(err); }
};

// @route GET /api/teacher/assignments
exports.getAssignments = async (req, res, next) => {
  try {
    const teacher = await getTeacherByUser(req.user._id);
    const assignments = await Assignment.find({ teacher: teacher._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: assignments });
  } catch (err) { next(err); }
};

// @route PUT /api/teacher/assignments/:id
exports.updateAssignment = async (req, res, next) => {
  try {
    const teacher = await getTeacherByUser(req.user._id);
    const assignment = await Assignment.findOneAndUpdate(
      { _id: req.params.id, teacher: teacher._id },
      req.body,
      { new: true }
    );
    if (!assignment) return res.status(404).json({ success: false, message: "Assignment not found" });
    res.json({ success: true, data: assignment });
  } catch (err) { next(err); }
};

// @route DELETE /api/teacher/assignments/:id
exports.deleteAssignment = async (req, res, next) => {
  try {
    const teacher = await getTeacherByUser(req.user._id);
    const assignment = await Assignment.findOneAndDelete({ _id: req.params.id, teacher: teacher._id });
    if (!assignment) return res.status(404).json({ success: false, message: "Assignment not found" });
    res.json({ success: true, message: "Assignment deleted" });
  } catch (err) { next(err); }
};

// @route GET /api/teacher/attendance-report
exports.getAttendanceReport = async (req, res, next) => {
  try {
    const teacher = await getTeacherByUser(req.user._id);
    const { subject, startDate, endDate } = req.query;
    const query = { teacher: teacher._id };
    if (subject) query.subject = subject;
    if (startDate && endDate) query.date = { $gte: new Date(startDate), $lte: new Date(endDate) };

    const report = await Attendance.aggregate([
      { $match: query },
      { $group: { _id: { student: "$student", subject: "$subject" }, total: { $sum: 1 }, present: { $sum: { $cond: [{ $eq: ["$status", "Present"] }, 1, 0] } } } },
      { $lookup: { from: "students", localField: "_id.student", foreignField: "_id", as: "studentInfo" } },
      { $unwind: "$studentInfo" },
      { $project: { rollNumber: "$studentInfo.rollNumber", fullName: "$studentInfo.fullName", subject: "$_id.subject", total: 1, present: 1, percentage: { $multiply: [{ $divide: ["$present", "$total"] }, 100] } } }
    ]);

    res.json({ success: true, data: report });
  } catch (err) { next(err); }
};
