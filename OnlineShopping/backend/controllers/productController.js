const asyncHandler = require("express-async-handler");
const Product = require("../models/Product");
const { cloudinary } = require("../config/cloudinary");

// @desc    Get all products with filters, search, pagination
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const {
    keyword, category, brand, minPrice, maxPrice, rating,
    occasion, fabric, fit, color, sort, page = 1, limit = 20,
    isFeatured, isTrending, isNewArrival,
  } = req.query;

  const query = { isActive: true };

  if (keyword) {
    query.$text = { $search: keyword };
  }
  if (category) query.category = { $in: category.split(",") };
  if (brand) query.brand = { $regex: brand, $options: "i" };
  if (minPrice || maxPrice) {
    query.discountedPrice = {};
    if (minPrice) query.discountedPrice.$gte = Number(minPrice);
    if (maxPrice) query.discountedPrice.$lte = Number(maxPrice);
  }
  if (rating) query.rating = { $gte: Number(rating) };
  if (occasion) query.occasion = { $in: occasion.split(",") };
  if (fabric) query.fabric = { $regex: fabric, $options: "i" };
  if (fit) query.fit = fit;
  if (color) query.color = { $regex: color, $options: "i" };
  if (isFeatured) query.isFeatured = true;
  if (isTrending) query.isTrending = true;
  if (isNewArrival) query.isNewArrival = true;

  const sortOptions = {
    newest: { createdAt: -1 },
    price_low: { discountedPrice: 1 },
    price_high: { discountedPrice: -1 },
    rating: { rating: -1 },
    popularity: { soldCount: -1 },
    discount: { discountPercent: -1 },
  };

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(query)
      .sort(sortOptions[sort] || { createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .select("-reviews"),
    Product.countDocuments(query),
  ]);

  res.json({
    success: true,
    products,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
    hasMore: pageNum * limitNum < total,
  });
});

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate("reviews.user", "name avatar");
  if (!product || !product.isActive) {
    res.status(404);
    throw new Error("Product not found");
  }
  res.json({ success: true, product });
});

// @desc    Get product by slug
// @route   GET /api/products/slug/:slug
// @access  Public
const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true })
    .populate("reviews.user", "name avatar");
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }
  res.json({ success: true, product });
});

// @desc    Create Product (Admin)
// @route   POST /api/products
// @access  Admin
const createProduct = asyncHandler(async (req, res) => {
  const {
    name, description, brand, category, subCategory, color, fabric,
    occasion, fit, price, discountPercent, sizeStock, isFeatured,
    isTrending, isNewArrival, tags, washCare, returnPolicy, deliveryTime, seller,
  } = req.body;

  // Images from cloudinary (uploaded via multer middleware)
  const images = req.files ? req.files.map(file => ({
    public_id: file.filename,
    url: file.path,
  })) : JSON.parse(req.body.existingImages || "[]");

  if (!images.length) {
    res.status(400);
    throw new Error("Please upload at least one image");
  }

  const product = await Product.create({
    name, description, brand, category, subCategory, color, fabric,
    occasion: JSON.parse(occasion || "[]"),
    fit, price: Number(price),
    discountPercent: Number(discountPercent || 0),
    sizeStock: JSON.parse(sizeStock || "[]"),
    images, isFeatured, isTrending, isNewArrival,
    tags: JSON.parse(tags || "[]"),
    washCare: JSON.parse(washCare || "[]"),
    returnPolicy, deliveryTime, seller,
    createdBy: req.user._id,
  });

  res.status(201).json({ success: true, message: "Product created successfully", product });
});

// @desc    Update Product (Admin)
// @route   PUT /api/products/:id
// @access  Admin
const updateProduct = asyncHandler(async (req, res) => {
  let product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  const updateData = { ...req.body };

  // Handle new image uploads
  if (req.files && req.files.length > 0) {
    const newImages = req.files.map(file => ({ public_id: file.filename, url: file.path }));
    const existingImages = JSON.parse(req.body.existingImages || "[]");
    updateData.images = [...existingImages, ...newImages];
  }

  // Parse JSON fields
  if (updateData.sizeStock) updateData.sizeStock = JSON.parse(updateData.sizeStock);
  if (updateData.occasion) updateData.occasion = JSON.parse(updateData.occasion);
  if (updateData.tags) updateData.tags = JSON.parse(updateData.tags);
  if (updateData.washCare) updateData.washCare = JSON.parse(updateData.washCare);

  product = await Product.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
  res.json({ success: true, message: "Product updated", product });
});

// @desc    Delete Product (Admin)
// @route   DELETE /api/products/:id
// @access  Admin
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  // Delete images from cloudinary
  for (const img of product.images) {
    await cloudinary.uploader.destroy(img.public_id);
  }

  await product.deleteOne();
  res.json({ success: true, message: "Product deleted successfully" });
});

// @desc    Add Review
// @route   POST /api/products/:id/review
// @access  Private
const addReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  // Check if already reviewed
  const alreadyReviewed = product.reviews.find(r => r.user.toString() === req.user._id.toString());
  if (alreadyReviewed) {
    res.status(400);
    throw new Error("You have already reviewed this product");
  }

  const review = { user: req.user._id, name: req.user.name, rating: Number(rating), comment };
  product.reviews.push(review);
  product.numReviews = product.reviews.length;
  product.rating = product.reviews.reduce((acc, r) => acc + r.rating, 0) / product.reviews.length;

  await product.save();
  res.status(201).json({ success: true, message: "Review added successfully" });
});

// @desc    Get categories
// @route   GET /api/products/categories
// @access  Public
const getCategories = asyncHandler(async (req, res) => {
  const categories = await Product.distinct("category", { isActive: true });
  const brands = await Product.distinct("brand", { isActive: true });
  res.json({ success: true, categories, brands });
});

// @desc    Get similar products
// @route   GET /api/products/:id/similar
// @access  Public
const getSimilarProducts = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  const similar = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
    isActive: true,
  }).limit(8).select("-reviews");
  res.json({ success: true, products: similar });
});

module.exports = { getProducts, getProduct, getProductBySlug, createProduct, updateProduct, deleteProduct, addReview, getCategories, getSimilarProducts };
