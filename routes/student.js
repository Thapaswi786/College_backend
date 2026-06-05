const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const { getProfile, getAttendance, getResults, getFees, getAssignments, getNotifications, getCourses, getLibrary } = require("../controllers/studentController");

router.use(protect, authorize("student"));

router.get("/profile", getProfile);
router.get("/attendance", getAttendance);
router.get("/results", getResults);
router.get("/fees", getFees);
router.get("/assignments", getAssignments);
router.get("/notifications", getNotifications);
router.get("/courses", getCourses);
router.get("/library", getLibrary);

module.exports = router;
