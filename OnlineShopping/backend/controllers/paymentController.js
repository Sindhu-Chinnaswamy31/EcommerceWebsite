const asyncHandler = require("express-async-handler");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const Order = require("../models/Order");

let razorpay;
try {
  razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
} catch (e) {
  console.warn("Razorpay not configured:", e.message);
}

// @desc    Create Razorpay Order
// @route   POST /api/payment/create-order
// @access  Private
const createRazorpayOrder = asyncHandler(async (req, res) => {
  if (!razorpay) {
    res.status(503);
    throw new Error("Payment service not configured");
  }

  const { amount, currency = "INR", receipt } = req.body;

  const options = {
    amount: Math.round(amount * 100), // Amount in paise
    currency,
    receipt: receipt || `receipt_${Date.now()}`,
    payment_capture: 1,
  };

  const order = await razorpay.orders.create(options);
  res.json({
    success: true,
    order,
    key: process.env.RAZORPAY_KEY_ID,
  });
});

// @desc    Verify Payment
// @route   POST /api/payment/verify
// @access  Private
const verifyPayment = asyncHandler(async (req, res) => {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId } = req.body;

  // Verify signature
  const body = razorpayOrderId + "|" + razorpayPaymentId;
  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(body.toString())
    .digest("hex");

  if (expectedSignature !== razorpaySignature) {
    res.status(400);
    throw new Error("Payment verification failed - invalid signature");
  }

  // Update order payment status
  if (orderId) {
    await Order.findByIdAndUpdate(orderId, {
      "paymentInfo.razorpayOrderId": razorpayOrderId,
      "paymentInfo.razorpayPaymentId": razorpayPaymentId,
      "paymentInfo.razorpaySignature": razorpaySignature,
      "paymentInfo.status": "paid",
      "paymentInfo.paidAt": new Date(),
      orderStatus: "Confirmed",
      $push: {
        trackingHistory: {
          status: "Confirmed",
          description: "Payment received. Order is confirmed.",
          timestamp: new Date(),
        },
      },
    });
  }

  res.json({ success: true, message: "Payment verified successfully" });
});

// @desc    Get Razorpay Key
// @route   GET /api/payment/key
// @access  Private
const getRazorpayKey = asyncHandler(async (req, res) => {
  res.json({ success: true, key: process.env.RAZORPAY_KEY_ID });
});

module.exports = { createRazorpayOrder, verifyPayment, getRazorpayKey };
