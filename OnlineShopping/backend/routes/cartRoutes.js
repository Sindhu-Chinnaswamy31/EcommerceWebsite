// cartRoutes.js
const express = require("express");
const cartRouter = express.Router();
const { getCart, addToCart, updateCartItem, removeFromCart, clearCart } = require("../controllers/cartController");
const { protect } = require("../middleware/authMiddleware");
cartRouter.get("/", protect, getCart);
cartRouter.post("/", protect, addToCart);
cartRouter.put("/:itemId", protect, updateCartItem);
cartRouter.delete("/clear", protect, clearCart);
cartRouter.delete("/:itemId", protect, removeFromCart);
module.exports = cartRouter;
