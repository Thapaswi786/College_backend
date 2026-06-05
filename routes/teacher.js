const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const { getProfile, getStudents, markAttendance, uploadMarks, createAssignment, getAssignments, updateAssignment, deleteAssignment, getAttendanceReport } = require("../controllers/teacherController");

router.use(protect, authorize("teacher"));

router.get("/profile", getProfile);
router.get("/students", getStudents);
router.post("/attendance", markAttendance);
router.get("/attendance-report", getAttendanceReport);
router.post("/marks", uploadMarks);
router.get("/assignments", getAssignments);
router.post("/assignments", createAssignment);
router.put("/assignments/:id", updateAssignment);
router.delete("/assignments/:id", deleteAssignment);

module.exports = router;
