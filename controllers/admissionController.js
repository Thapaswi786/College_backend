const Admission = require("../models/Admission");
const sendEmail = require("../utils/sendEmail");

// @route POST /api/admission/apply
exports.submitApplication = async (req, res, next) => {
  try {
    const data = { ...req.body };

    // Attach uploaded files
    if (req.files) {
      if (req.files.photo) data.photo = req.files.photo[0].filename;
      if (req.files.tenthMarksheet) data.tenthMarksheet = req.files.tenthMarksheet[0].filename;
      if (req.files.twelfthMarksheet) data.twelfthMarksheet = req.files.twelfthMarksheet[0].filename;
      if (req.files.idProof) data.idProof = req.files.idProof[0].filename;
    }

    const existing = await Admission.findOne({ email: data.email });
    if (existing) {
      return res.status(400).json({ success: false, message: "An application with this email already exists" });
    }

    const admission = await Admission.create(data);

    // Send confirmation email
    try {
      await sendEmail({
        email: admission.email,
        subject: `Application Received - ${admission.applicationId} | Hogwarts University`,
        html: `
          <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:30px;border:1px solid #e0e0e0;border-radius:10px;">
            <h2 style="color:#1a2a6c;">🎓 Hogwarts University</h2>
            <h3>Application Confirmation</h3>
            <p>Dear <strong>${admission.firstName} ${admission.lastName}</strong>,</p>
            <p>Your admission application has been successfully received.</p>
            <table style="width:100%;border-collapse:collapse;margin:20px 0;">
              <tr><td style="padding:8px;border:1px solid #ddd;background:#f9f9f9;"><strong>Application ID</strong></td><td style="padding:8px;border:1px solid #ddd;">${admission.applicationId}</td></tr>
              <tr><td style="padding:8px;border:1px solid #ddd;background:#f9f9f9;"><strong>Course Applied</strong></td><td style="padding:8px;border:1px solid #ddd;">${admission.course}</td></tr>
              <tr><td style="padding:8px;border:1px solid #ddd;background:#f9f9f9;"><strong>Status</strong></td><td style="padding:8px;border:1px solid #ddd;">Pending Review</td></tr>
            </table>
            <p>Our admissions team will review your application within <strong>3–5 working days</strong>.</p>
            <p style="color:#888;font-size:0.85rem;">Please keep your Application ID safe for future reference.</p>
          </div>
        `,
      });
    } catch (emailErr) {
      console.warn("Email sending failed:", emailErr.message);
    }

    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      applicationId: admission.applicationId,
      data: admission,
    });
  } catch (err) { next(err); }
};

// @route GET /api/admission/status/:applicationId
exports.checkStatus = async (req, res, next) => {
  try {
    const admission = await Admission.findOne({ applicationId: req.params.applicationId }).select(
      "applicationId firstName lastName course status createdAt reviewNote"
    );
    if (!admission) return res.status(404).json({ success: false, message: "Application not found" });
    res.json({ success: true, data: admission });
  } catch (err) { next(err); }
};
