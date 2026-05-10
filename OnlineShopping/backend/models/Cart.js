const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  size: { type: String, required: true },
  quantity: { type: Number, required: true, default: 1, min: 1, max: 10 },
  price: Number,
  discountedPrice: Number,
});

const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    items: [cartItemSchema],
    couponCode: String,
    couponDiscount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Virtual for cart total
cartSchema.virtual("total").get(function () {
  return this.items.reduce((acc, item) => acc + (item.discountedPrice || item.price) * item.quantity, 0);
});

module.exports = mongoose.model("Cart", cartSchema);
