import { createContext, useContext, useState, useEffect } from "react";
import { cartAPI } from "../services/api";
import { useAuth } from "./AuthContext";
import toast from "react-hot-toast";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState({ items: [] });
  const [loading, setLoading] = useState(false);
  const { isLoggedIn } = useAuth();

  const fetchCart = async () => {
    if (!isLoggedIn) return;
    try {
      const { data } = await cartAPI.get();
      setCart(data.cart);
    } catch (e) {
      console.error("Cart fetch error:", e);
    }
  };

  useEffect(() => {
    if (isLoggedIn) fetchCart();
    else setCart({ items: [] });
  }, [isLoggedIn]);

  const addToCart = async (productId, size, quantity = 1) => {
    if (!isLoggedIn) {
      toast.error("Please login to add items to cart");
      return false;
    }
    setLoading(true);
    try {
      const { data } = await cartAPI.add({ productId, size, quantity });
      setCart(data.cart);
      toast.success("Added to cart! 🛍️");
      return true;
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed to add to cart");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      const { data } = await cartAPI.update(itemId, { quantity });
      setCart(data.cart);
    } catch (e) {
      toast.error("Failed to update cart");
    }
  };

  const removeItem = async (itemId) => {
    try {
      const { data } = await cartAPI.remove(itemId);
      setCart(data.cart);
      toast.success("Item removed from cart");
    } catch (e) {
      toast.error("Failed to remove item");
    }
  };

  const clearCart = async () => {
    try {
      await cartAPI.clear();
      setCart({ items: [] });
    } catch (e) {
      console.error(e);
    }
  };

  const cartCount = cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;
  const cartTotal = cart?.items?.reduce((acc, item) => acc + (item.discountedPrice || item.price) * item.quantity, 0) || 0;
  const cartDiscount = cart?.items?.reduce((acc, item) => acc + (item.price - (item.discountedPrice || item.price)) * item.quantity, 0) || 0;

  return (
    <CartContext.Provider value={{ cart, loading, cartCount, cartTotal, cartDiscount, addToCart, updateQuantity, removeItem, clearCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
};
