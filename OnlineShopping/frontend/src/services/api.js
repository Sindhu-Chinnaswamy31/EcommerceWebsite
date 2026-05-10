import axios from "axios";

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api",
  timeout: 30000,
});

// Request interceptor - attach token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  register: (data) => API.post("/auth/register", data),
  login: (data) => API.post("/auth/login", data),
  getMe: () => API.get("/auth/me"),
  updateProfile: (data) => API.put("/auth/update-profile", data),
  changePassword: (data) => API.put("/auth/change-password", data),
  forgotPassword: (data) => API.post("/auth/forgot-password", data),
  resetPassword: (token, data) => API.put(`/auth/reset-password/${token}`, data),
  verifyEmail: (token) => API.get(`/auth/verify-email/${token}`),
  addAddress: (data) => API.post("/auth/address", data),
  deleteAddress: (id) => API.delete(`/auth/address/${id}`),
};

// Products
export const productAPI = {
  getAll: (params) => API.get("/products", { params }),
  getOne: (id) => API.get(`/products/${id}`),
  getBySlug: (slug) => API.get(`/products/slug/${slug}`),
  getSimilar: (id) => API.get(`/products/${id}/similar`),
  getCategories: () => API.get("/products/categories"),
  addReview: (id, data) => API.post(`/products/${id}/review`, data),
  // Admin
  create: (formData) => API.post("/products", formData, { headers: { "Content-Type": "multipart/form-data" } }),
  update: (id, formData) => API.put(`/products/${id}`, formData, { headers: { "Content-Type": "multipart/form-data" } }),
  delete: (id) => API.delete(`/products/${id}`),
};

// Cart
export const cartAPI = {
  get: () => API.get("/cart"),
  add: (data) => API.post("/cart", data),
  update: (itemId, data) => API.put(`/cart/${itemId}`, data),
  remove: (itemId) => API.delete(`/cart/${itemId}`),
  clear: () => API.delete("/cart/clear"),
};

// Wishlist
export const wishlistAPI = {
  get: () => API.get("/wishlist"),
  toggle: (productId) => API.post(`/wishlist/${productId}`),
};

// Orders
export const orderAPI = {
  create: (data) => API.post("/orders", data),
  getMyOrders: (params) => API.get("/orders/my-orders", { params }),
  getOne: (id) => API.get(`/orders/${id}`),
  getTracking: (id) => API.get(`/orders/${id}/tracking`),
  cancel: (id, data) => API.put(`/orders/${id}/cancel`, data),
  // Admin
  getAll: (params) => API.get("/orders/admin/all", { params }),
  updateStatus: (id, data) => API.put(`/orders/${id}/status`, data),
};

// Payment
export const paymentAPI = {
  getKey: () => API.get("/payment/key"),
  createOrder: (data) => API.post("/payment/create-order", data),
  verify: (data) => API.post("/payment/verify", data),
};

// Admin
export const adminAPI = {
  getDashboard: () => API.get("/admin/dashboard"),
  getUsers: (params) => API.get("/admin/users", { params }),
  updateUserRole: (id, data) => API.put(`/admin/users/${id}/role`, data),
  deleteUser: (id) => API.delete(`/admin/users/${id}`),
};

export default API;
