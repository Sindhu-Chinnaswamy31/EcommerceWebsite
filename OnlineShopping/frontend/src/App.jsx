import React, { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import Navbar from "./components/common/Navbar";
import Footer from "./components/common/Footer";
import Loader from "./components/common/Loader";
import "./styles/global.css";

// Lazy load pages
const Home = lazy(() => import("./pages/user/Home"));
const ProductList = lazy(() => import("./pages/user/ProductList"));
const ProductDetail = lazy(() => import("./pages/user/ProductDetail"));
const Cart = lazy(() => import("./pages/user/Cart"));
const Wishlist = lazy(() => import("./pages/user/Wishlist"));
const Checkout = lazy(() => import("./pages/user/Checkout"));
const OrderSuccess = lazy(() => import("./pages/user/OrderSuccess"));
const MyOrders = lazy(() => import("./pages/user/MyOrders"));
const OrderTracking = lazy(() => import("./pages/user/OrderTracking"));
const Profile = lazy(() => import("./pages/user/Profile"));
const Login = lazy(() => import("./pages/auth/Login"));
const Register = lazy(() => import("./pages/auth/Register"));
const ForgotPassword = lazy(() => import("./pages/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/auth/ResetPassword"));
const VerifyEmail = lazy(() => import("./pages/auth/VerifyEmail"));

// Admin Pages
const AdminDashboard = lazy(() => import("./pages/admin/Dashboard"));
const AdminProducts = lazy(() => import("./pages/admin/Products"));
const AdminAddProduct = lazy(() => import("./pages/admin/AddProduct"));
const AdminOrders = lazy(() => import("./pages/admin/Orders"));
const AdminUsers = lazy(() => import("./pages/admin/Users"));

// Route Guards
const PrivateRoute = ({ children }) => {
  const { isLoggedIn, loading } = useAuth();
  if (loading) return <Loader />;
  return isLoggedIn ? children : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }) => {
  const { isAdmin, isLoggedIn, loading } = useAuth();
  if (loading) return <Loader />;
  if (!isLoggedIn) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { isLoggedIn, loading } = useAuth();
  if (loading) return <Loader />;
  return !isLoggedIn ? children : <Navigate to="/" replace />;
};

function AppContent() {
  return (
    <div className="app">
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: { background: "#1d1d1d", color: "#fff", borderRadius: "8px" },
          success: { iconTheme: { primary: "#FF3F6C", secondary: "#fff" } },
        }}
      />
      <Routes>
        {/* Admin Layout (no Navbar/Footer) */}
        <Route path="/admin/*" element={
          <AdminRoute>
            <Routes>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="products/add" element={<AdminAddProduct />} />
              <Route path="products/edit/:id" element={<AdminAddProduct />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="" element={<Navigate to="dashboard" />} />
            </Routes>
          </AdminRoute>
        } />

        {/* Main Layout */}
        <Route path="/*" element={
          <>
            <Navbar />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/products" element={<ProductList />} />
                <Route path="/products/:id" element={<ProductDetail />} />
                <Route path="/category/:category" element={<ProductList />} />
                <Route path="/search" element={<ProductList />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/wishlist" element={<PrivateRoute><Wishlist /></PrivateRoute>} />
                <Route path="/checkout" element={<PrivateRoute><Checkout /></PrivateRoute>} />
                <Route path="/order-success/:id" element={<PrivateRoute><OrderSuccess /></PrivateRoute>} />
                <Route path="/orders" element={<PrivateRoute><MyOrders /></PrivateRoute>} />
                <Route path="/orders/:id" element={<PrivateRoute><OrderTracking /></PrivateRoute>} />
                <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
                <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
                <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
                <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
                <Route path="/reset-password/:token" element={<ResetPassword />} />
                <Route path="/verify-email/:token" element={<VerifyEmail />} />
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </main>
            <Footer />
          </>
        } />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <Suspense fallback={<Loader />}>
            <AppContent />
          </Suspense>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
