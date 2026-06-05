const express = require("express");
const router = express.Router();
const { submitApplication, checkStatus } = require("../controllers/admissionController");
const { uploadAdmissionDocs } = require("../middleware/upload");

router.post("/apply", uploadAdmissionDocs, submitApplication);
router.get("/status/:applicationId", checkStatus);

module.exports = router;
