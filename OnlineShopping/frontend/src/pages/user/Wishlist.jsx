import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { wishlistAPI } from "../../services/api";
import ProductCard from "../../components/common/ProductCard";
import Loader from "../../components/common/Loader";

export default function Wishlist() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = async () => {
    try {
      const { data } = await wishlistAPI.get();
      setWishlist(data.wishlist);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchWishlist(); }, []);

  const handleWishlistChange = (productId, isWishlisted) => {
    if (!isWishlisted) setWishlist(w => w.filter(p => p._id !== productId));
  };

  if (loading) return <Loader />;

  return (
    <div style={{ padding: "24px 0 60px" }}>
      <div className="container">
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: 24 }}>
          My Wishlist <span style={{ fontSize: "1rem", color: "var(--gray)", fontWeight: 400 }}>({wishlist.length} items)</span>
        </h1>

        {wishlist.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">❤️</div>
            <h3>Your wishlist is empty</h3>
            <p>Save items you love here</p>
            <Link to="/products" className="btn btn-primary">Explore Products</Link>
          </div>
        ) : (
          <div className="products-grid">
            {wishlist.map(product => (
              <ProductCard
                key={product._id}
                product={product}
                wishlisted={true}
                onWishlistChange={handleWishlistChange}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
