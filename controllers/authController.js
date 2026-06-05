const crypto = require("crypto");
const User = require("../models/User");
const Student = require("../models/Student");
const sendEmail = require("../utils/sendEmail");

// Helper: send token response
const sendTokenResponse = (user, statusCode, res) => {
  const token = user.getSignedJwtToken();
  const options = {
    expires: new Date(Date.now() + parseInt(process.env.JWT_COOKIE_EXPIRE) * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  };

  user.lastLogin = Date.now();
  user.save({ validateBeforeSave: false });

  res.status(statusCode).cookie("token", token, options).json({
    success: true,
    token,
    role: user.role,
    user: {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      department: user.department,
      rollNumber: user.rollNumber,
    },
  });
};

// @desc    Register student
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { fullName, email, mobileNumber, rollNumber, department, password, confirmPassword } = req.body;

    if (password !== confirmPassword) {
      return res.status(400).json({ success: false, message: "Passwords do not match" });
    }

    const existingEmail = await User.findOne({ email });
    if (existingEmail) return res.status(400).json({ success: false, message: "Email already registered" });

    const existingRoll = await User.findOne({ rollNumber });
    if (existingRoll) return res.status(400).json({ success: false, message: "Roll number already exists" });

    const user = await User.create({ fullName, email, mobileNumber, rollNumber, department, password, role: "student" });

    sendTokenResponse(user, 201, res);
  } catch (err) {
    next(err);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { identifier, password, role } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({ success: false, message: "Please provide identifier and password" });
    }

    // Find by email or rollNumber
    const user = await User.findOne({
      $or: [{ email: identifier.toLowerCase() }, { rollNumber: identifier }],
    }).select("+password");

    if (!user) return res.status(401).json({ success: false, message: "Invalid credentials" });

    const isMatch = await user.matchPassword(password);
    if (!isMatch) return res.status(401).json({ success: false, message: "Invalid credentials" });

    if (role && user.role !== role) {
      return res.status(403).json({ success: false, message: `This account is not registered as ${role}` });
    }

    sendTokenResponse(user, 200, res);
  } catch (err) {
    next(err);
  }
};

// @desc    Logout
// @route   POST /api/auth/logout
// @access  Private
exports.logout = (req, res) => {
  res.cookie("token", "none", { expires: new Date(Date.now() + 5 * 1000), httpOnly: true });
  res.json({ success: true, message: "Logged out successfully" });
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(404).json({ success: false, message: "No user with that email" });

    const resetToken = user.getResetPasswordToken();
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

    await sendEmail({
      email: user.email,
      subject: "Hogwarts University - Password Reset Request",
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:30px;border:1px solid #e0e0e0;border-radius:10px;">
          <h2 style="color:#1a2a6c;">🎓 Hogwarts University</h2>
          <h3>Password Reset Request</h3>
          <p>Hello <strong>${user.fullName}</strong>,</p>
          <p>You requested a password reset. Click the button below to reset your password:</p>
          <a href="${resetUrl}" style="display:inline-block;padding:12px 24px;background:#1a2a6c;color:#fff;border-radius:6px;text-decoration:none;margin:20px 0;">Reset Password</a>
          <p style="color:#888;font-size:0.85rem;">This link expires in <strong>10 minutes</strong>. If you did not request this, please ignore this email.</p>
          <hr style="margin-top:30px;border:none;border-top:1px solid #e0e0e0;">
          <p style="color:#888;font-size:0.8rem;">© 2026 Hogwarts University. All rights reserved.</p>
        </div>
      `,
    });

    res.json({ success: true, message: "Password reset email sent" });
  } catch (err) {
    next(err);
  }
};

// @desc    Reset password
// @route   POST /api/auth/reset-password/:resettoken
// @access  Public
exports.resetPassword = async (req, res, next) => {
  try {
    const resetPasswordToken = crypto.createHash("sha256").update(req.params.resettoken).digest("hex");
    const user = await User.findOne({ resetPasswordToken, resetPasswordExpire: { $gt: Date.now() } });

    if (!user) return res.status(400).json({ success: false, message: "Invalid or expired reset token" });

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    sendTokenResponse(user, 200, res);
  } catch (err) {
    next(err);
  }
};
