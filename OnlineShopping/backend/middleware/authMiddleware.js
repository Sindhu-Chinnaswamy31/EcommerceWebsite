const jwt = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");
const User = require("../models/User");

// Protect routes - verify JWT
const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    res.status(401);
    throw new Error("Not authorized. Please login.");
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select("-password");
    if (!req.user) {
      res.status(401);
      throw new Error("User not found.");
    }
    next();
  } catch (error) {
    res.status(401);
    throw new Error("Token is invalid or expired. Please login again.");
  }
});

// Admin only
const adminOnly = asyncHandler(async (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403);
    throw new Error("Access denied. Admin only.");
  }
});

// Send token response
const sendTokenResponse = (user, statusCode, res, message = "Success") => {
  const token = user.getJWTToken();
  const userObj = {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    avatar: user.avatar,
    isVerified: user.isVerified,
    addresses: user.addresses,
    wishlist: user.wishlist,
  };
  res.status(statusCode).json({ success: true, message, token, user: userObj });
};

module.exports = { protect, adminOnly, sendTokenResponse };
