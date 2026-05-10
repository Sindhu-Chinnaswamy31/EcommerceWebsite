# 🛍️ Myntra Clone — Women's Fashion E-Commerce

> A full-stack, production-grade **Myntra-inspired** e-commerce platform built with the **MERN Stack** for portfolio demonstration.

![Myntra Clone Banner](https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&h=400&fit=crop)

---

## ✨ Features

### 👤 User Features
- 🔐 **Authentication** — Register, Login, JWT-based sessions
- 📧 **Email Verification** — Beautiful HTML email on signup
- 🔑 **Forgot/Reset Password** — Secure token-based flow
- 🛍️ **Product Browsing** — Filter by category, price, brand, rating, occasion
- 🔍 **Full-Text Search** — MongoDB text search across all products
- ❤️ **Wishlist** — Save favourite items
- 🛒 **Shopping Cart** — Add/remove/update quantities
- 💳 **Razorpay Payment** — Cards, UPI, Net Banking, Wallets
- 💵 **Cash on Delivery** — COD option available
- 📦 **Order Tracking** — Real-time status with timeline
- 📧 **Order Emails** — Beautiful HTML email on every order event
- 📱 **SMS Notifications** — Twilio SMS on order/delivery
- 👗 **Size Selection** — Per-size stock management
- ⭐ **Reviews & Ratings** — Rate and review products
- 📍 **Address Management** — Multiple saved addresses

### 🛡️ Admin Features
- 📊 **Dashboard** — Revenue charts, order stats, top products
- 👗 **Product Management** — Add/Edit/Delete with Cloudinary image upload
- 📦 **Order Management** — Update status, tracking ID, send notifications
- 👥 **User Management** — View, promote/demote, delete users
- 🏷️ **Product Flags** — Featured, Trending, New Arrival toggles

### 🎨 Design
- Myntra-inspired UI/UX
- Fully responsive (mobile-first)
- Smooth animations & transitions
- Professional color system

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, React Router v6, Context API |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB + Mongoose |
| **Auth** | JWT (JSON Web Tokens) + bcryptjs |
| **Images** | Cloudinary + Multer |
| **Payment** | Razorpay |
| **Email** | Nodemailer (Gmail SMTP) |
| **SMS** | Twilio |
| **Styling** | Custom CSS (Myntra Design System) |
| **Icons** | React Icons (Feather) |

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- Cloudinary account (free)
- Razorpay account (test mode)
- Gmail account (with App Password)
- Twilio account (optional)

---

### 1️⃣ Clone & Install

```bash
# Clone repository
git clone https://github.com/yourusername/myntra-clone.git
cd myntra-clone

# Install all dependencies (root + backend + frontend)
npm run install:all
```

---

### 2️⃣ Configure Environment

```bash
# Copy the example env file
cp backend/.env.example backend/.env
```

Edit `backend/.env` with your credentials:

```env
# MongoDB
MONGO_URI=mongodb://localhost:27017/myntra_clone

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this

# Cloudinary (get from cloudinary.com)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Gmail (use App Password, not regular password)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_16_char_app_password
EMAIL_FROM=noreply@myntraclone.com
EMAIL_FROM_NAME=Myntra Clone

# Twilio (optional - for SMS)
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE_NUMBER=+1234567890

# Razorpay (test mode)
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxx
RAZORPAY_KEY_SECRET=your_secret

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

> **Gmail App Password**: Go to Google Account → Security → 2-Step Verification → App Passwords → Generate

---

### 3️⃣ Seed the Database

```bash
npm run seed
```

This creates:
- **Admin account**: `admin@myntraclone.com` / `Admin@123456`
- **Test user**: `user@test.com` / `User@123456`
- **8 sample products** across categories

---

### 4️⃣ Run the App

```bash
# Run both backend + frontend simultaneously
npm run dev
```

- 🌐 Frontend: http://localhost:3000
- 🔌 Backend API: http://localhost:5000
- 📊 Admin Panel: http://localhost:3000/admin/dashboard

---

## 📁 Project Structure

```
myntra-clone/
├── backend/
│   ├── config/
│   │   ├── db.js              # MongoDB connection
│   │   └── cloudinary.js      # Cloudinary + Multer config
│   ├── controllers/
│   │   ├── authController.js  # Register, Login, Password Reset
│   │   ├── productController.js
│   │   ├── orderController.js # Orders + Email/SMS notifications
│   │   ├── cartController.js
│   │   ├── paymentController.js # Razorpay integration
│   │   └── adminController.js  # Dashboard stats
│   ├── middleware/
│   │   └── authMiddleware.js   # JWT protect + adminOnly
│   ├── models/
│   │   ├── User.js            # User + Address schema
│   │   ├── Product.js         # Product + Review schema
│   │   ├── Order.js           # Order + Tracking schema
│   │   └── Cart.js
│   ├── routes/                # All API routes
│   ├── utils/
│   │   ├── emailService.js    # HTML email templates
│   │   ├── smsService.js      # Twilio SMS service
│   │   └── seeder.js          # DB seeder
│   └── server.js
│
└── frontend/
    └── src/
        ├── components/
        │   ├── common/        # Navbar, Footer, ProductCard, Loader
        │   └── admin/         # AdminLayout
        ├── context/
        │   ├── AuthContext.jsx
        │   └── CartContext.jsx
        ├── pages/
        │   ├── user/          # Home, ProductList, ProductDetail, Cart,
        │   │                  # Checkout, Orders, Profile, Wishlist
        │   ├── auth/          # Login, Register, ForgotPassword, etc.
        │   └── admin/         # Dashboard, Products, Orders, Users
        ├── services/
        │   └── api.js         # Axios API client
        └── styles/
            └── global.css     # Myntra design system
```

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/auth/verify-email/:token` | Verify email |
| POST | `/api/auth/forgot-password` | Send reset link |
| PUT | `/api/auth/reset-password/:token` | Reset password |
| PUT | `/api/auth/update-profile` | Update profile |
| POST | `/api/auth/address` | Add/update address |
| DELETE | `/api/auth/address/:id` | Delete address |

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | Get all products (filters, search, pagination) |
| GET | `/api/products/:id` | Get single product |
| GET | `/api/products/categories` | Get categories & brands |
| GET | `/api/products/:id/similar` | Similar products |
| POST | `/api/products/:id/review` | Add review |
| POST | `/api/products` | Create product (Admin) |
| PUT | `/api/products/:id` | Update product (Admin) |
| DELETE | `/api/products/:id` | Delete product (Admin) |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/orders` | Place order |
| GET | `/api/orders/my-orders` | Get my orders |
| GET | `/api/orders/:id` | Get order details |
| GET | `/api/orders/:id/tracking` | Order tracking |
| PUT | `/api/orders/:id/cancel` | Cancel order |
| GET | `/api/orders/admin/all` | All orders (Admin) |
| PUT | `/api/orders/:id/status` | Update status (Admin) |

### Payment
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/payment/create-order` | Create Razorpay order |
| POST | `/api/payment/verify` | Verify payment |

### Cart & Wishlist
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/cart` | Get cart |
| POST | `/api/cart` | Add to cart |
| PUT | `/api/cart/:itemId` | Update quantity |
| DELETE | `/api/cart/:itemId` | Remove item |
| GET | `/api/wishlist` | Get wishlist |
| POST | `/api/wishlist/:productId` | Toggle wishlist |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard` | Dashboard stats |
| GET | `/api/admin/users` | All users |
| PUT | `/api/admin/users/:id/role` | Update user role |

---

## 📱 SMS Notifications (Twilio)

SMS is sent on these events:
- ✅ Order confirmed
- 🚚 Order shipped (with tracking ID)
- 📦 Out for delivery
- 🎉 Order delivered
- ❌ Order cancelled

---

## 📧 Email Notifications (Nodemailer)

Beautiful HTML emails sent on:
- 🎉 Welcome / Email Verification
- 📦 Order Confirmation (with full order details)
- 🚚 Shipping / Delivery updates
- 🔐 Password Reset

---

## 💳 Payment Flow (Razorpay)

```
User clicks "Place Order"
  → Backend creates Razorpay order
  → Frontend opens Razorpay checkout
  → User pays (Card/UPI/NetBanking)
  → Razorpay calls handler with payment ID
  → Backend verifies signature (HMAC SHA256)
  → Order status updated to "Confirmed"
  → Email + SMS sent to user
```

---

## 🚀 Deployment

### Backend (Railway / Render)
1. Push code to GitHub
2. Connect to Railway/Render
3. Set environment variables
4. Deploy!

### Frontend (Vercel / Netlify)
```bash
cd frontend
npm run build
# Deploy the /build folder
```

### Update Frontend API URL
Create `frontend/.env`:
```env
REACT_APP_API_URL=https://your-backend-url.railway.app/api
```

---

## 🎯 Portfolio Highlights

This project demonstrates:
- ✅ Full MERN Stack architecture
- ✅ JWT Authentication with refresh
- ✅ Role-based access control (Admin/User)
- ✅ Third-party integrations (Razorpay, Twilio, Cloudinary, Nodemailer)
- ✅ Real-time notifications (Email + SMS)
- ✅ File upload with cloud storage
- ✅ Advanced MongoDB queries (text search, aggregation)
- ✅ Responsive UI/UX design
- ✅ State management with Context API
- ✅ Protected routes & lazy loading
- ✅ Production-ready error handling

---

## 👨‍💻 Author

Built as a **portfolio project** to showcase full-stack MERN development skills.

---

## 📄 License

MIT License — feel free to use for learning and portfolio purposes.
