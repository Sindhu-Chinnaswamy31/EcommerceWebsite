const asyncHandler = require("express-async-handler");
const Cart = require("../models/Cart");
const Product = require("../models/Product");

// @desc    Get Cart
// @route   GET /api/cart
// @access  Private
const getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id }).populate("items.product", "name images brand color discountedPrice price discountPercent sizeStock isActive");
  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }
  // Filter out inactive products
  cart.items = cart.items.filter(item => item.product && item.product.isActive);
  res.json({ success: true, cart });
});

// @desc    Add to Cart
// @route   POST /api/cart
// @access  Private
const addToCart = asyncHandler(async (req, res) => {
  const { productId, size, quantity = 1 } = req.body;

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    res.status(404);
    throw new Error("Product not found");
  }

  const sizeData = product.sizeStock.find(s => s.size === size);
  if (!sizeData || sizeData.stock < quantity) {
    res.status(400);
    throw new Error("Selected size is out of stock");
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  const existingItemIdx = cart.items.findIndex(
    item => item.product.toString() === productId && item.size === size
  );

  if (existingItemIdx > -1) {
    cart.items[existingItemIdx].quantity = Math.min(
      cart.items[existingItemIdx].quantity + quantity,
      10
    );
  } else {
    cart.items.push({
      product: productId,
      size,
      quantity,
      price: product.price,
      discountedPrice: product.discountedPrice,
    });
  }

  await cart.save();
  await cart.populate("items.product", "name images brand color discountedPrice price discountPercent");

  res.json({ success: true, message: "Added to cart", cart });
});

// @desc    Update Cart Item
// @route   PUT /api/cart/:itemId
// @access  Private
const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    res.status(404);
    throw new Error("Cart not found");
  }

  const item = cart.items.id(req.params.itemId);
  if (!item) {
    res.status(404);
    throw new Error("Item not found in cart");
  }

  if (quantity <= 0) {
    cart.items.pull(req.params.itemId);
  } else {
    item.quantity = Math.min(quantity, 10);
  }

  await cart.save();
  await cart.populate("items.product", "name images brand color discountedPrice price discountPercent");
  res.json({ success: true, message: "Cart updated", cart });
});

// @desc    Remove from Cart
// @route   DELETE /api/cart/:itemId
// @access  Private
const removeFromCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    res.status(404);
    throw new Error("Cart not found");
  }
  cart.items.pull(req.params.itemId);
  await cart.save();
  await cart.populate("items.product", "name images brand color discountedPrice price discountPercent");
  res.json({ success: true, message: "Item removed", cart });
});

// @desc    Clear Cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
  res.json({ success: true, message: "Cart cleared" });
});

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart };
