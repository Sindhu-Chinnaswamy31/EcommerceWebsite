const express = require("express");
const router = express.Router();
const { getProducts, getProduct, getProductBySlug, createProduct, updateProduct, deleteProduct, addReview, getCategories, getSimilarProducts } = require("../controllers/productController");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const { upload } = require("../config/cloudinary");

router.get("/", getProducts);
router.get("/categories", getCategories);
router.get("/slug/:slug", getProductBySlug);
router.get("/:id", getProduct);
router.get("/:id/similar", getSimilarProducts);
router.post("/:id/review", protect, addReview);

// Admin routes
router.post("/", protect, adminOnly, upload.array("images", 8), createProduct);
router.put("/:id", protect, adminOnly, upload.array("images", 8), updateProduct);
router.delete("/:id", protect, adminOnly, deleteProduct);

module.exports = router;
