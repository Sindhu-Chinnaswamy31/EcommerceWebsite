import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiHeart } from "react-icons/fi";
import { FaHeart, FaStar } from "react-icons/fa";
import { wishlistAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

export default function ProductCard({ product, wishlisted: initialWishlisted = false, onWishlistChange }) {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const handleWishlist = async (e) => {
    e.stopPropagation();
    if (!isLoggedIn) { toast.error("Please login to wishlist items"); return; }
    setWishlistLoading(true);
    try {
      const { data } = await wishlistAPI.toggle(product._id);
      setWishlisted(data.isWishlisted);
      toast.success(data.message);
      onWishlistChange && onWishlistChange(product._id, data.isWishlisted);
    } catch {
      toast.error("Failed to update wishlist");
    } finally {
      setWishlistLoading(false);
    }
  };

  const img = product.images?.[0]?.url || "https://via.placeholder.com/300x400?text=No+Image";

  return (
    <div className="product-card" onClick={() => navigate(`/products/${product._id}`)}>
      <div className="product-image">
        <img src={img} alt={product.name} loading="lazy" />
        <button
          className="wishlist-btn"
          onClick={handleWishlist}
          disabled={wishlistLoading}
          aria-label="Add to wishlist"
        >
          {wishlisted
            ? <FaHeart size={16} color="#FF3F6C" />
            : <FiHeart size={16} color="#696b79" />}
        </button>
        {product.discountPercent > 0 && (
          <span className="discount-badge">{product.discountPercent}% OFF</span>
        )}
        {product.isNewArrival && !product.discountPercent && (
          <span className="discount-badge" style={{ background: "#03a685" }}>NEW</span>
        )}
      </div>
      <div className="product-info">
        <div className="brand">{product.brand}</div>
        <div className="name">{product.name}</div>
        {product.rating > 0 && (
          <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 4 }}>
            <span style={{ background: "#14958f", color: "white", fontSize: 10, fontWeight: 700, padding: "2px 5px", borderRadius: 3, display: "flex", alignItems: "center", gap: 2 }}>
              {product.rating.toFixed(1)} <FaStar size={8} />
            </span>
            <span style={{ color: "var(--mid-gray)", fontSize: 11 }}>({product.numReviews})</span>
          </div>
        )}
        <div className="price-row">
          <span className="price">₹{product.discountedPrice?.toLocaleString("en-IN")}</span>
          {product.discountPercent > 0 && (
            <>
              <span className="original-price">₹{product.price?.toLocaleString("en-IN")}</span>
              <span className="discount-text">({product.discountPercent}% OFF)</span>
            </>
          )}
        </div>
        {product.totalStock === 0 && (
          <span style={{ color: "#e74c3c", fontSize: 11, fontWeight: 700 }}>Out of Stock</span>
        )}
      </div>
    </div>
  );
}
