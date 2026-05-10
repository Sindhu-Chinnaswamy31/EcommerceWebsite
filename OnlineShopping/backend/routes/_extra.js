// wishlistRoutes.js
const express = require("express");
const wishlistRouter = express.Router();
const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const { protect } = require("../middleware/authMiddleware");

wishlistRouter.get("/", protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate("wishlist", "name images brand discountedPrice price discountPercent rating numReviews");
  res.json({ success: true, wishlist: user.wishlist });
}));

wishlistRouter.post("/:productId", protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const idx = user.wishlist.indexOf(req.params.productId);
  let message;
  if (idx > -1) {
    user.wishlist.splice(idx, 1);
    message = "Removed from wishlist";
  } else {
    user.wishlist.push(req.params.productId);
    message = "Added to wishlist";
  }
  await user.save();
  res.json({ success: true, message, wishlist: user.wishlist });
}));

module.exports = wishlistRouter;

// reviewRoutes.js (placeholder)
// Reviews are handled via /api/products/:id/review

// userRoutes.js
const userRouter = express.Router();
const asyncHandler2 = require("express-async-handler");
const User2 = require("../models/User");
const { protect: protectUser } = require("../middleware/authMiddleware");
userRouter.get("/profile", protectUser, asyncHandler2(async (req, res) => {
  const user = await User2.findById(req.user._id).populate("wishlist", "name images discountedPrice");
  res.json({ success: true, user });
}));
module.exports = { wishlistRouter, userRouter };
