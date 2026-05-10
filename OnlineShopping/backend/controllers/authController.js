const asyncHandler = require("express-async-handler");
const crypto = require("crypto");
const User = require("../models/User");
const { sendTokenResponse } = require("../middleware/authMiddleware");
const { sendEmail } = require("../utils/emailService");
const { sendSMS } = require("../utils/smsService");

// @desc    Register User
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    res.status(400);
    throw new Error("User with this email already exists");
  }

  const user = await User.create({ name, email, password, phone });

  // Send verification email
  const verifyToken = user.getEmailVerificationToken();
  await user.save({ validateBeforeSave: false });
  const verifyUrl = `${process.env.FRONTEND_URL}/verify-email/${verifyToken}`;
  await sendEmail({ to: email, templateName: "welcomeEmail", templateData: [name, verifyUrl] });

  // Send welcome SMS
  if (phone) {
    await sendSMS({ to: phone, templateName: "welcomeSMS", templateData: [name] });
  }

  sendTokenResponse(user, 201, res, "Registration successful! Please verify your email.");
});

// @desc    Login User
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400);
    throw new Error("Please provide email and password");
  }

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  user.lastLogin = Date.now();
  await user.save({ validateBeforeSave: false });

  sendTokenResponse(user, 200, res, "Login successful");
});

// @desc    Verify Email
// @route   GET /api/auth/verify-email/:token
// @access  Public
const verifyEmail = asyncHandler(async (req, res) => {
  const emailVerificationToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  const user = await User.findOne({
    emailVerificationToken,
    emailVerificationExpire: { $gt: Date.now() },
  });

  if (!user) {
    res.status(400);
    throw new Error("Invalid or expired verification link");
  }

  user.isVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpire = undefined;
  await user.save({ validateBeforeSave: false });

  res.json({ success: true, message: "Email verified successfully! You can now login." });
});

// @desc    Forgot Password
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    res.status(404);
    throw new Error("No user found with this email");
  }

  const resetToken = user.getResetPasswordToken();
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
  await sendEmail({ to: user.email, templateName: "resetPassword", templateData: [user.name, resetUrl] });

  res.json({ success: true, message: "Password reset link sent to your email" });
});

// @desc    Reset Password
// @route   PUT /api/auth/reset-password/:token
// @access  Public
const resetPassword = asyncHandler(async (req, res) => {
  const resetPasswordToken = crypto.createHash("sha256").update(req.params.token).digest("hex");

  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    res.status(400);
    throw new Error("Invalid or expired reset token");
  }

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  sendTokenResponse(user, 200, res, "Password reset successful");
});

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate("wishlist", "name images discountedPrice brand");
  res.json({ success: true, user });
});

// @desc    Update Profile
// @route   PUT /api/auth/update-profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, phone },
    { new: true, runValidators: true }
  );
  res.json({ success: true, message: "Profile updated", user });
});

// @desc    Change Password
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("+password");
  const { currentPassword, newPassword } = req.body;

  if (!(await user.comparePassword(currentPassword))) {
    res.status(400);
    throw new Error("Current password is incorrect");
  }

  user.password = newPassword;
  await user.save();
  sendTokenResponse(user, 200, res, "Password changed successfully");
});

// @desc    Add/Update Address
// @route   POST /api/auth/address
// @access  Private
const addAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  
  if (req.body.isDefault) {
    user.addresses.forEach(addr => (addr.isDefault = false));
  }
  
  if (req.body._id) {
    // Update existing
    const idx = user.addresses.findIndex(a => a._id.toString() === req.body._id);
    if (idx > -1) user.addresses[idx] = { ...user.addresses[idx].toObject(), ...req.body };
  } else {
    if (user.addresses.length === 0) req.body.isDefault = true;
    user.addresses.push(req.body);
  }
  
  await user.save();
  res.json({ success: true, message: "Address saved", addresses: user.addresses });
});

// @desc    Delete Address
// @route   DELETE /api/auth/address/:id
// @access  Private
const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.addresses = user.addresses.filter(a => a._id.toString() !== req.params.id);
  await user.save();
  res.json({ success: true, message: "Address deleted", addresses: user.addresses });
});

module.exports = { register, login, verifyEmail, forgotPassword, resetPassword, getMe, updateProfile, changePassword, addAddress, deleteAddress };
