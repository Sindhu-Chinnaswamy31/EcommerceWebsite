const express = require("express");
const router = express.Router();
const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate("wishlist", "name images brand discountedPrice price discountPercent rating numReviews color");
  res.json({ success: true, wishlist: user.wishlist });
}));

router.post("/:productId", protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const productIdStr = req.params.productId;
  const existingIdx = user.wishlist.findIndex(id => id.toString() === productIdStr);
  let message, isWishlisted;
  if (existingIdx > -1) {
    user.wishlist.splice(existingIdx, 1);
    message = "Removed from wishlist";
    isWishlisted = false;
  } else {
    user.wishlist.push(productIdStr);
    message = "Added to wishlist";
    isWishlisted = true;
  }
  await user.save();
  res.json({ success: true, message, isWishlisted, wishlist: user.wishlist });
}));

module.exports = router;
