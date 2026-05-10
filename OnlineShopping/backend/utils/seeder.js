const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();

const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");

const connectDB = require("../config/db");

const SAMPLE_PRODUCTS = [
  {
    name: "Libas Women Floral Printed Kurta",
    description: "Beautiful floral printed kurta in cotton fabric. Perfect for casual and semi-formal occasions. Features a round neck and 3/4 sleeves.",
    brand: "Libas",
    category: "Kurtas & Suits",
    color: "Pink",
    fabric: "Cotton",
    fit: "Regular",
    occasion: ["Casual", "Ethnic"],
    price: 1299,
    discountPercent: 40,
    isFeatured: true,
    isNewArrival: true,
    sizeStock: [
      { size: "XS", stock: 10 }, { size: "S", stock: 15 }, { size: "M", stock: 20 },
      { size: "L", stock: 18 }, { size: "XL", stock: 12 }, { size: "XXL", stock: 8 },
    ],
    images: [
      { public_id: "sample_1", url: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=400&h=500&fit=crop" },
      { public_id: "sample_1b", url: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=400&h=500&fit=crop&sat=-30" },
    ],
    tags: ["kurta", "floral", "cotton", "ethnic"],
    washCare: ["Machine wash cold", "Do not bleach", "Iron on low heat"],
    rating: 4.2, numReviews: 128, soldCount: 340,
  },
  {
    name: "W Women Solid Straight Kurta",
    description: "Classic solid straight kurta from W. Made with premium rayon fabric. Elegant minimal design perfect for office wear.",
    brand: "W",
    category: "Kurtas & Suits",
    color: "Navy Blue",
    fabric: "Rayon",
    fit: "Straight",
    occasion: ["Formal", "Casual"],
    price: 1999,
    discountPercent: 30,
    isFeatured: true,
    isTrending: true,
    sizeStock: [
      { size: "S", stock: 12 }, { size: "M", stock: 20 }, { size: "L", stock: 15 }, { size: "XL", stock: 10 },
    ],
    images: [
      { public_id: "sample_2", url: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=400&h=500&fit=crop" },
    ],
    tags: ["kurta", "straight", "office", "formal"],
    rating: 4.5, numReviews: 89, soldCount: 210,
  },
  {
    name: "Biba Women Anarkali Kurta",
    description: "Gorgeous Anarkali style kurta with heavy embroidery. Perfect for festive occasions and weddings.",
    brand: "Biba",
    category: "Kurtas & Suits",
    color: "Magenta",
    fabric: "Silk Blend",
    fit: "Flared",
    occasion: ["Wedding", "Party", "Ethnic"],
    price: 3499,
    discountPercent: 25,
    isFeatured: true,
    sizeStock: [
      { size: "S", stock: 8 }, { size: "M", stock: 12 }, { size: "L", stock: 10 }, { size: "XL", stock: 6 },
    ],
    images: [
      { public_id: "sample_3", url: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=400&h=500&fit=crop" },
    ],
    tags: ["anarkali", "ethnic", "wedding", "festive"],
    rating: 4.7, numReviews: 203, soldCount: 156,
  },
  {
    name: "Zara Women Floral Wrap Dress",
    description: "Chic wrap dress with floral print. Features a V-neck, wrap front and midi length. Perfect for brunches and casual outings.",
    brand: "Zara",
    category: "Dresses",
    color: "Multicolor",
    fabric: "Viscose",
    fit: "Regular",
    occasion: ["Casual", "Party"],
    price: 2999,
    discountPercent: 20,
    isTrending: true,
    isNewArrival: true,
    sizeStock: [
      { size: "XS", stock: 5 }, { size: "S", stock: 10 }, { size: "M", stock: 15 }, { size: "L", stock: 8 },
    ],
    images: [
      { public_id: "sample_4", url: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=400&h=500&fit=crop" },
    ],
    tags: ["dress", "floral", "wrap", "midi", "casual"],
    rating: 4.3, numReviews: 67, soldCount: 89,
  },
  {
    name: "H&M Women Crop Top",
    description: "Trendy cropped top with ribbed texture. Pairs perfectly with high-waist jeans or skirts.",
    brand: "H&M",
    category: "Tops & T-Shirts",
    color: "White",
    fabric: "Cotton Blend",
    fit: "Slim",
    occasion: ["Casual"],
    price: 799,
    discountPercent: 50,
    isTrending: true,
    sizeStock: [
      { size: "XS", stock: 20 }, { size: "S", stock: 25 }, { size: "M", stock: 30 }, { size: "L", stock: 15 }, { size: "XL", stock: 10 },
    ],
    images: [
      { public_id: "sample_5", url: "https://images.unsplash.com/photo-1571945153237-4929e783af4a?w=400&h=500&fit=crop" },
    ],
    tags: ["crop top", "ribbed", "casual", "summer"],
    rating: 4.1, numReviews: 312, soldCount: 590,
  },
  {
    name: "Levis Women 311 Shaping Skinny Jeans",
    description: "Flattering skinny jeans with shaping technology. Made with stretch denim for all-day comfort.",
    brand: "Levi's",
    category: "Jeans",
    color: "Dark Blue",
    fabric: "Denim",
    fit: "Skinny",
    occasion: ["Casual"],
    price: 3799,
    discountPercent: 35,
    isFeatured: true,
    sizeStock: [
      { size: "26", stock: 8 }, { size: "28", stock: 12 }, { size: "30", stock: 15 },
      { size: "32", stock: 10 }, { size: "34", stock: 6 },
    ],
    images: [
      { public_id: "sample_6", url: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=400&h=500&fit=crop" },
    ],
    tags: ["jeans", "denim", "skinny", "levi's"],
    rating: 4.6, numReviews: 445, soldCount: 720,
  },
  {
    name: "Sabyasachi Inspired Banarasi Saree",
    description: "Exquisite Banarasi silk saree with gold zari work. A timeless piece for weddings and special occasions.",
    brand: "FabIndia",
    category: "Sarees",
    color: "Royal Red",
    fabric: "Banarasi Silk",
    occasion: ["Wedding", "Ethnic", "Party"],
    price: 8999,
    discountPercent: 15,
    isFeatured: true,
    sizeStock: [{ size: "Free Size", stock: 25 }],
    images: [
      { public_id: "sample_7", url: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400&h=500&fit=crop" },
    ],
    tags: ["saree", "banarasi", "silk", "wedding", "ethnic"],
    rating: 4.8, numReviews: 78, soldCount: 45,
  },
  {
    name: "Puma Women Running Tights",
    description: "High-performance running tights with moisture-wicking technology. 4-way stretch for maximum movement.",
    brand: "Puma",
    category: "Sportswear",
    color: "Black",
    fabric: "Polyester",
    fit: "Slim",
    occasion: ["Sports"],
    price: 2499,
    discountPercent: 40,
    isTrending: true,
    sizeStock: [
      { size: "XS", stock: 10 }, { size: "S", stock: 15 }, { size: "M", stock: 20 }, { size: "L", stock: 12 }, { size: "XL", stock: 8 },
    ],
    images: [
      { public_id: "sample_8", url: "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=400&h=500&fit=crop" },
    ],
    tags: ["sportswear", "running", "tights", "puma", "gym"],
    rating: 4.4, numReviews: 234, soldCount: 410,
  },
];

const seedDB = async () => {
  try {
    await connectDB();
    console.log("🔗 Connected to MongoDB");

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Order.deleteMany({}),
    ]);
    console.log("🗑️  Cleared existing data");

    // Create admin
    const admin = await User.create({
      name: "Admin User",
      email: process.env.ADMIN_EMAIL || "admin@myntraclone.com",
      password: process.env.ADMIN_PASSWORD || "Admin@123456",
      role: "admin",
      isVerified: true,
      phone: "9876543210",
    });
    console.log(`✅ Admin created: ${admin.email}`);

    // Create test user
    const testUser = await User.create({
      name: "Test User",
      email: "user@test.com",
      password: "User@123456",
      role: "user",
      isVerified: true,
      phone: "9123456789",
    });
    console.log(`✅ Test user created: ${testUser.email}`);

    // Create products
    const products = await Product.insertMany(
      SAMPLE_PRODUCTS.map(p => ({ ...p, createdBy: admin._id }))
    );
    console.log(`✅ ${products.length} sample products created`);

    console.log("\n🎉 Database seeded successfully!\n");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("📧 Admin Email:    admin@myntraclone.com");
    console.log("🔑 Admin Password: Admin@123456");
    console.log("📧 User Email:     user@test.com");
    console.log("🔑 User Password:  User@123456");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    process.exit(0);
  } catch (err) {
    console.error("❌ Seeding failed:", err);
    process.exit(1);
  }
};

seedDB();
