// orderRoutes.js
const express = require("express");
const router = express.Router();
const { createOrder, getMyOrders, getOrder, cancelOrder, updateOrderStatus, getAllOrders, getTracking } = require("../controllers/orderController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

router.post("/", protect, createOrder);
router.get("/my-orders", protect, getMyOrders);
router.get("/admin/all", protect, adminOnly, getAllOrders);
router.get("/:id", protect, getOrder);
router.get("/:id/tracking", protect, getTracking);
router.put("/:id/cancel", protect, cancelOrder);
router.put("/:id/status", protect, adminOnly, updateOrderStatus);

module.exports = router;
