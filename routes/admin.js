const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getDashboard, getAllAdmissions, approveAdmission, rejectAdmission,
  getAllTeachers, addTeacher, updateTeacher, deleteTeacher,
  getAllStudents, getDepartments, addDepartment, updateDepartment,
  createNotification, getNotifications,
} = require("../controllers/adminController");

router.use(protect, authorize("admin"));

router.get("/dashboard", getDashboard);

// Admissions
router.get("/admissions", getAllAdmissions);
router.put("/admissions/:id/approve", approveAdmission);
router.put("/admissions/:id/reject", rejectAdmission);

// Teachers
router.get("/teachers", getAllTeachers);
router.post("/teachers", addTeacher);
router.put("/teachers/:id", updateTeacher);
router.delete("/teachers/:id", deleteTeacher);

// Students
router.get("/students", getAllStudents);

// Departments
router.get("/departments", getDepartments);
router.post("/departments", addDepartment);
router.put("/departments/:id", updateDepartment);

// Notifications
router.get("/notifications", getNotifications);
router.post("/notifications", createNotification);

module.exports = router;
