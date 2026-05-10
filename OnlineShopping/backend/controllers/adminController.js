const asyncHandler = require("express-async-handler");
const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");

// @desc    Get Admin Dashboard Stats
// @route   GET /api/admin/dashboard
// @access  Admin
const getDashboardStats = asyncHandler(async (req, res) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

  const [
    totalOrders, totalRevenue, totalUsers, totalProducts,
    monthOrders, monthRevenue, lastMonthRevenue,
    recentOrders, topProducts, ordersByStatus,
    revenueByDay, newUsersThisMonth,
  ] = await Promise.all([
    Order.countDocuments(),
    Order.aggregate([{ $group: { _id: null, total: { $sum: "$pricing.totalAmount" } } }]),
    User.countDocuments({ role: "user" }),
    Product.countDocuments({ isActive: true }),
    Order.countDocuments({ createdAt: { $gte: startOfMonth } }),
    Order.aggregate([
      { $match: { createdAt: { $gte: startOfMonth } } },
      { $group: { _id: null, total: { $sum: "$pricing.totalAmount" } } },
    ]),
    Order.aggregate([
      { $match: { createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth } } },
      { $group: { _id: null, total: { $sum: "$pricing.totalAmount" } } },
    ]),
    Order.find().sort({ createdAt: -1 }).limit(10).populate("user", "name email"),
    Product.find({ isActive: true }).sort({ soldCount: -1 }).limit(5).select("name brand images soldCount discountedPrice"),
    Order.aggregate([{ $group: { _id: "$orderStatus", count: { $sum: 1 } } }]),
    Order.aggregate([
      { $match: { createdAt: { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, revenue: { $sum: "$pricing.totalAmount" }, orders: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    User.countDocuments({ role: "user", createdAt: { $gte: startOfMonth } }),
  ]);

  const totalRev = totalRevenue[0]?.total || 0;
  const monthRev = monthRevenue[0]?.total || 0;
  const lastMonthRev = lastMonthRevenue[0]?.total || 0;
  const revenueGrowth = lastMonthRev > 0 ? (((monthRev - lastMonthRev) / lastMonthRev) * 100).toFixed(1) : 100;

  res.json({
    success: true,
    stats: {
      totalOrders, totalRevenue: totalRev, totalUsers, totalProducts,
      monthOrders, monthRevenue: monthRev, revenueGrowth,
      newUsersThisMonth,
    },
    recentOrders,
    topProducts,
    ordersByStatus,
    revenueByDay,
  });
});

// @desc    Get all users (Admin)
// @route   GET /api/admin/users
// @access  Admin
const getAllUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, search, role } = req.query;
  const query = {};
  if (search) query.$or = [{ name: { $regex: search, $options: "i" } }, { email: { $regex: search, $options: "i" } }];
  if (role) query.role = role;

  const [users, total] = await Promise.all([
    User.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit)),
    User.countDocuments(query),
  ]);

  res.json({ success: true, users, total, page: Number(page), pages: Math.ceil(total / limit) });
});

// @desc    Update user role (Admin)
// @route   PUT /api/admin/users/:id/role
// @access  Admin
const updateUserRole = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true });
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }
  res.json({ success: true, message: "User role updated", user });
});

// @desc    Delete user (Admin)
// @route   DELETE /api/admin/users/:id
// @access  Admin
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }
  res.json({ success: true, message: "User deleted" });
});

module.exports = { getDashboardStats, getAllUsers, updateUserRole, deleteUser };
