// userRoutes.js
const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const asyncHandler = require("express-async-handler");
const User = require("../models/User");

router.get("/profile", protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate("wishlist", "name images discountedPrice");
  res.json({ success: true, user });
}));

module.exports = router;
