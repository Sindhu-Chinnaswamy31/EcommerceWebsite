const asyncHandler = require("express-async-handler");
const Order = require("../models/Order");
const Product = require("../models/Product");
const Cart = require("../models/Cart");
const { sendEmail } = require("../utils/emailService");
const { sendSMS } = require("../utils/smsService");

// @desc    Create Order
// @route   POST /api/orders
// @access  Private
const createOrder = asyncHandler(async (req, res) => {
  const { orderItems, shippingAddress, paymentInfo, pricing } = req.body;

  if (!orderItems || orderItems.length === 0) {
    res.status(400);
    throw new Error("No order items");
  }

  // Validate stock
  for (const item of orderItems) {
    const product = await Product.findById(item.product);
    if (!product) {
      res.status(404);
      throw new Error(`Product ${item.name} not found`);
    }
    const sizeData = product.sizeStock.find(s => s.size === item.size);
    if (!sizeData || sizeData.stock < item.quantity) {
      res.status(400);
      throw new Error(`Insufficient stock for ${product.name} in size ${item.size}`);
    }
  }

  // Calculate estimated delivery
  const estimatedDelivery = new Date();
  estimatedDelivery.setDate(estimatedDelivery.getDate() + 5);

  const order = await Order.create({
    user: req.user._id,
    orderItems,
    shippingAddress,
    pricing,
    paymentInfo: {
      ...paymentInfo,
      status: paymentInfo.method === "cod" ? "pending" : "pending",
    },
    estimatedDelivery,
    trackingHistory: [{
      status: "Placed",
      description: "Your order has been placed successfully",
      timestamp: new Date(),
    }],
  });

  // Reduce stock
  for (const item of orderItems) {
    await Product.findOneAndUpdate(
      { _id: item.product, "sizeStock.size": item.size },
      {
        $inc: {
          "sizeStock.$.stock": -item.quantity,
          soldCount: item.quantity,
        },
      }
    );
  }

  // Clear cart
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });

  // Send order confirmation email
  const populatedOrder = await Order.findById(order._id);
  await sendEmail({
    to: req.user.email,
    templateName: "orderConfirmation",
    templateData: [req.user.name, populatedOrder],
  });

  // Send SMS
  if (req.user.phone) {
    await sendSMS({
      to: req.user.phone,
      templateName: "orderConfirmed",
      templateData: [order.invoiceNumber, pricing.totalAmount],
    });
  }

  res.status(201).json({ success: true, message: "Order placed successfully!", order });
});

// @desc    Get user orders
// @route   GET /api/orders/my-orders
// @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status } = req.query;
  const query = { user: req.user._id };
  if (status) query.orderStatus = status;

  const orders = await Order.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit))
    .populate("orderItems.product", "name images brand");

  const total = await Order.countDocuments(query);
  res.json({ success: true, orders, total, page: Number(page), pages: Math.ceil(total / limit) });
});

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate("user", "name email phone");
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    res.status(403);
    throw new Error("Not authorized to view this order");
  }
  res.json({ success: true, order });
});

// @desc    Cancel Order
// @route   PUT /api/orders/:id/cancel
// @access  Private
const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized");
  }
  if (["Shipped", "Out for Delivery", "Delivered"].includes(order.orderStatus)) {
    res.status(400);
    throw new Error("Cannot cancel this order at this stage");
  }

  order.orderStatus = "Cancelled";
  order.cancelledAt = new Date();
  order.cancelReason = req.body.reason || "Cancelled by customer";
  order.trackingHistory.push({
    status: "Cancelled",
    description: req.body.reason || "Order cancelled by customer",
    timestamp: new Date(),
  });

  // Restore stock
  for (const item of order.orderItems) {
    await Product.findOneAndUpdate(
      { _id: item.product, "sizeStock.size": item.size },
      { $inc: { "sizeStock.$.stock": item.quantity, soldCount: -item.quantity } }
    );
  }

  await order.save();

  // Send notifications
  await sendEmail({
    to: req.user.email,
    templateName: "orderStatusUpdate",
    templateData: [req.user.name, order, "Cancelled"],
  });

  res.json({ success: true, message: "Order cancelled successfully", order });
});

// @desc    Update Order Status (Admin)
// @route   PUT /api/orders/:id/status
// @access  Admin
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, trackingId, location, description } = req.body;
  const order = await Order.findById(req.params.id).populate("user", "name email phone");

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  order.orderStatus = status;
  if (trackingId) order.trackingId = trackingId;
  if (status === "Delivered") {
    order.deliveredAt = new Date();
    order.paymentInfo.status = "paid";
    order.paymentInfo.paidAt = new Date();
  }

  const trackingDescriptions = {
    Confirmed: "Your order has been confirmed and is being processed",
    Processing: "Your order is being packed",
    Shipped: "Your order has been shipped",
    "Out for Delivery": "Your order is out for delivery",
    Delivered: "Your order has been delivered successfully",
  };

  order.trackingHistory.push({
    status,
    description: description || trackingDescriptions[status] || `Order status: ${status}`,
    location: location || "",
    timestamp: new Date(),
  });

  await order.save();

  // Send email and SMS notifications
  await sendEmail({
    to: order.user.email,
    templateName: "orderStatusUpdate",
    templateData: [order.user.name, order, status],
  });

  if (order.user.phone) {
    const smsTemplateMap = {
      Shipped: "orderShipped",
      "Out for Delivery": "outForDelivery",
      Delivered: "orderDelivered",
    };
    if (smsTemplateMap[status]) {
      await sendSMS({
        to: order.user.phone,
        templateName: smsTemplateMap[status],
        templateData: status === "Shipped" ? [order.invoiceNumber, order.trackingId || "N/A"] : [order.invoiceNumber],
      });
    }
  }

  res.json({ success: true, message: "Order status updated", order });
});

// @desc    Get all orders (Admin)
// @route   GET /api/orders/admin/all
// @access  Admin
const getAllOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status, search } = req.query;
  const query = {};
  if (status) query.orderStatus = status;
  if (search) query.invoiceNumber = { $regex: search, $options: "i" };

  const [orders, total, stats] = await Promise.all([
    Order.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate("user", "name email phone"),
    Order.countDocuments(query),
    Order.aggregate([
      { $group: { _id: "$orderStatus", count: { $sum: 1 }, revenue: { $sum: "$pricing.totalAmount" } } },
    ]),
  ]);

  res.json({ success: true, orders, total, stats, page: Number(page), pages: Math.ceil(total / limit) });
});

// @desc    Get order tracking
// @route   GET /api/orders/:id/tracking
// @access  Private
const getTracking = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).select("trackingHistory orderStatus trackingId estimatedDelivery deliveredAt orderItems shippingAddress invoiceNumber pricing");
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  if (order.user && order.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    res.status(403);
    throw new Error("Not authorized");
  }
  res.json({ success: true, tracking: order });
});

module.exports = { createOrder, getMyOrders, getOrder, cancelOrder, updateOrderStatus, getAllOrders, getTracking };
