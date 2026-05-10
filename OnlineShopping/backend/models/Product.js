const mongoose = require("mongoose");
const slugify = require("slugify");

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
    images: [{ public_id: String, url: String }],
  },
  { timestamps: true }
);

const sizeStockSchema = new mongoose.Schema({
  size: {
    type: String,
    required: true,
    enum: ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "Free Size",
           "24", "26", "28", "30", "32", "34", "36", "38", "40"],
  },
  stock: { type: Number, required: true, default: 0 },
});

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxLength: [200, "Product name cannot exceed 200 characters"],
    },
    slug: { type: String, unique: true },
    description: {
      type: String,
      required: [true, "Product description is required"],
      maxLength: [2000, "Description cannot exceed 2000 characters"],
    },
    brand: {
      type: String,
      required: [true, "Brand is required"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: [
        "Kurtas & Suits",
        "Sarees",
        "Lehengas",
        "Tops & T-Shirts",
        "Dresses",
        "Jeans",
        "Trousers & Capris",
        "Skirts & Palazzos",
        "Jackets & Coats",
        "Sweaters & Sweatshirts",
        "Nightwear & Loungewear",
        "Sportswear",
        "Western Wear",
        "Ethnic Wear",
        "Lingerie & Innerwear",
        "Maternity",
        "Plus Size",
      ],
    },
    subCategory: String,
    color: { type: String, required: true },
    fabric: String,
    occasion: {
      type: [String],
      enum: ["Casual", "Formal", "Party", "Wedding", "Sports", "Ethnic", "Beach"],
    },
    fit: {
      type: String,
      enum: ["Regular", "Slim", "Loose", "Oversize", "Relaxed", "Skinny"],
    },
    images: [
      {
        public_id: { type: String, required: true },
        url: { type: String, required: true },
      },
    ],
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    discountPercent: {
      type: Number,
      default: 0,
      min: 0,
      max: 90,
    },
    discountedPrice: { type: Number },
    sizeStock: [sizeStockSchema],
    totalStock: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    tags: [String],
    reviews: [reviewSchema],
    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
    soldCount: { type: Number, default: 0 },
    returnPolicy: { type: String, default: "30 days return policy" },
    deliveryTime: { type: String, default: "3-7 business days" },
    washCare: [String],
    seller: { type: String, default: "Myntra Clone" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

// Create slug before save
productSchema.pre("save", function (next) {
  if (this.isModified("name")) {
    this.slug = slugify(this.name + "-" + Date.now(), { lower: true, strict: true });
  }
  // Calculate discounted price
  if (this.discountPercent > 0) {
    this.discountedPrice = Math.round(this.price - (this.price * this.discountPercent) / 100);
  } else {
    this.discountedPrice = this.price;
  }
  // Calculate total stock
  this.totalStock = this.sizeStock.reduce((acc, s) => acc + s.stock, 0);
  next();
});

// Index for search
productSchema.index({ name: "text", brand: "text", description: "text", tags: "text" });
productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ discountedPrice: 1 });

module.exports = mongoose.model("Product", productSchema);
