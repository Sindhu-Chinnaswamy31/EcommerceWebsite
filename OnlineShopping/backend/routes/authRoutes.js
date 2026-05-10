// authRoutes.js
const express = require("express");
const router = express.Router();
const { register, login, verifyEmail, forgotPassword, resetPassword, getMe, updateProfile, changePassword, addAddress, deleteAddress } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

router.post("/register", register);
router.post("/login", login);
router.get("/verify-email/:token", verifyEmail);
router.post("/forgot-password", forgotPassword);
router.put("/reset-password/:token", resetPassword);
router.get("/me", protect, getMe);
router.put("/update-profile", protect, updateProfile);
router.put("/change-password", protect, changePassword);
router.post("/address", protect, addAddress);
router.delete("/address/:id", protect, deleteAddress);

module.exports = router;
