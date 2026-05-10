import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { FiHeart, FiShare2, FiTruck, FiRefreshCw, FiShield, FiChevronRight, FiStar } from "react-icons/fi";
import { FaHeart, FaStar } from "react-icons/fa";
import { productAPI, wishlistAPI } from "../../services/api";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import ProductCard from "../../components/common/ProductCard";
import Loader from "../../components/common/Loader";
import toast from "react-hot-toast";
import "./ProductDetail.css";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, loading: cartLoading } = useCart();
  const { isLoggedIn, user } = useAuth();

  const [product, setProduct] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedImage, setSelectedImage] = useState(0);
  const [wishlisted, setWishlisted] = useState(false);
  const [sizeError, setSizeError] = useState(false);
  const [pincode, setPincode] = useState("");
  const [deliveryInfo, setDeliveryInfo] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [activeTab, setActiveTab] = useState("details");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const { data } = await productAPI.getOne(id);
        setProduct(data.product);
        if (data.product.images?.length > 0) setSelectedImage(0);
        // Check wishlist
        if (user?.wishlist?.includes(id)) setWishlisted(true);
      } catch {
        toast.error("Product not found");
        navigate("/products");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    productAPI.getSimilar(id).then(({ data }) => setSimilar(data.products)).catch(() => {});
    window.scrollTo(0, 0);
  }, [id]);

  const handleAddToCart = async () => {
    if (!selectedSize) { setSizeError(true); return; }
    setSizeError(false);
    const success = await addToCart(product._id, selectedSize);
  };

  const handleBuyNow = async () => {
    if (!selectedSize) { setSizeError(true); return; }
    if (!isLoggedIn) { navigate("/login"); return; }
    setSizeError(false);
    const success = await addToCart(product._id, selectedSize);
    if (success) navigate("/cart");
  };

  const handleWishlist = async () => {
    if (!isLoggedIn) { toast.error("Please login to add to wishlist"); return; }
    try {
      const { data } = await wishlistAPI.toggle(product._id);
      setWishlisted(data.isWishlisted);
      toast.success(data.message);
    } catch { toast.error("Failed"); }
  };

  const checkDelivery = () => {
    if (pincode.length === 6) {
      setDeliveryInfo(`✅ Delivery available to ${pincode}. Estimated delivery in 4-6 business days.`);
    } else {
      setDeliveryInfo("Please enter a valid 6-digit pincode");
    }
  };

  const handleReview = async () => {
    try {
      await productAPI.addReview(product._id, { rating: reviewRating, comment: reviewText });
      toast.success("Review submitted!");
      setShowReviewForm(false);
      const { data } = await productAPI.getOne(id);
      setProduct(data.product);
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed to submit review");
    }
  };

  if (loading) return <Loader />;
  if (!product) return null;

  const inStock = product.totalStock > 0;
  const availableSizes = product.sizeStock?.filter(s => s.stock > 0) || [];

  return (
    <div className="product-detail">
      {/* Breadcrumb */}
      <div className="breadcrumb container">
        <Link to="/">Home</Link> <FiChevronRight size={12} />
        <Link to="/products">Women</Link> <FiChevronRight size={12} />
        <Link to={`/category/${product.category}`}>{product.category}</Link> <FiChevronRight size={12} />
        <span>{product.brand}</span>
      </div>

      <div className="container">
        <div className="pd-grid">
          {/* Images */}
          <div className="pd-images">
            <div className="image-thumbs">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  className={`thumb ${i === selectedImage ? "active" : ""}`}
                  onClick={() => setSelectedImage(i)}
                >
                  <img src={img.url} alt={`${product.name} ${i + 1}`} />
                </button>
              ))}
            </div>
            <div className="main-image">
              <img src={product.images[selectedImage]?.url} alt={product.name} />
              {!inStock && (
                <div className="out-of-stock-overlay">
                  <span>Out of Stock</span>
                </div>
              )}
              {product.discountPercent > 0 && (
                <div className="image-badge">{product.discountPercent}% OFF</div>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="pd-info">
            <div className="pd-brand">{product.brand}</div>
            <h1 className="pd-name">{product.name}</h1>

            {/* Rating */}
            {product.numReviews > 0 && (
              <div className="pd-rating">
                <span className="rating-badge">
                  {product.rating.toFixed(1)} <FaStar size={11} />
                </span>
                <span className="rating-count">{product.numReviews} ratings</span>
              </div>
            )}

            <div className="pd-divider" />

            {/* Price */}
            <div className="pd-price-section">
              <div className="pd-price">₹{product.discountedPrice?.toLocaleString("en-IN")}</div>
              {product.discountPercent > 0 && (
                <div className="pd-price-meta">
                  <span className="pd-original-price">MRP ₹{product.price?.toLocaleString("en-IN")}</span>
                  <span className="pd-discount">({product.discountPercent}% OFF)</span>
                </div>
              )}
              <p style={{ color: "var(--gray)", fontSize: 12, marginTop: 4 }}>inclusive of all taxes</p>
            </div>

            {/* Offers */}
            <div className="offers-section">
              <h4 className="offers-title">Available Offers</h4>
              <div className="offer-item">🏦 10% off on HDFC Bank Credit Cards, up to ₹500</div>
              <div className="offer-item">💳 5% Cashback on Myntra Clone Co-Brand Card</div>
              <div className="offer-item">🎁 Special Price: Get extra {product.discountPercent}% off</div>
            </div>

            <div className="pd-divider" />

            {/* Size Selection */}
            {availableSizes.length > 0 && (
              <div className="size-section">
                <div className="size-header">
                  <span className="size-label">SELECT SIZE</span>
                  <button className="size-chart-btn">Size Chart</button>
                </div>
                <div className="sizes-grid">
                  {product.sizeStock.map(({ size, stock }) => (
                    <button
                      key={size}
                      className={`size-btn ${selectedSize === size ? "active" : ""} ${stock === 0 ? "out" : ""}`}
                      onClick={() => { if (stock > 0) { setSelectedSize(size); setSizeError(false); } }}
                      disabled={stock === 0}
                    >
                      {size}
                      {stock <= 3 && stock > 0 && <span className="size-low-stock">Only {stock} left</span>}
                    </button>
                  ))}
                </div>
                {sizeError && <p className="size-error">⚠️ Please select a size</p>}
              </div>
            )}

            {/* Action Buttons */}
            <div className="pd-actions">
              <button
                className={`btn-add-cart ${!inStock ? "disabled" : ""}`}
                onClick={handleAddToCart}
                disabled={!inStock || cartLoading}
              >
                🛍️ {inStock ? "ADD TO BAG" : "OUT OF STOCK"}
              </button>
              {inStock && (
                <button className="btn-buy-now" onClick={handleBuyNow}>
                  ⚡ BUY NOW
                </button>
              )}
            </div>

            <button className="wishlist-full-btn" onClick={handleWishlist}>
              {wishlisted ? <FaHeart color="var(--pink)" /> : <FiHeart />}
              {wishlisted ? "WISHLISTED" : "WISHLIST"}
            </button>

            <div className="pd-divider" />

            {/* Delivery Check */}
            <div className="delivery-section">
              <h4 className="delivery-title">🚚 Delivery Details</h4>
              <div className="delivery-input-row">
                <input
                  type="text"
                  placeholder="Enter pincode"
                  value={pincode}
                  onChange={e => setPincode(e.target.value.replace(/\D/, "").slice(0, 6))}
                  className="pincode-input"
                />
                <button className="check-btn" onClick={checkDelivery}>Check</button>
              </div>
              {deliveryInfo && <p className="delivery-info">{deliveryInfo}</p>}
              <div className="delivery-meta">
                <span>📦 {product.deliveryTime || "3-7 business days"}</span>
                <span>↩️ {product.returnPolicy || "30-day returns"}</span>
              </div>
            </div>

            <div className="pd-divider" />

            {/* Product Details Tabs */}
            <div className="pd-tabs">
              {["details", "care", "reviews"].map(tab => (
                <button
                  key={tab}
                  className={`pd-tab ${activeTab === tab ? "active" : ""}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            {activeTab === "details" && (
              <div className="pd-tab-content">
                <table className="details-table">
                  <tbody>
                    {[
                      ["Brand", product.brand],
                      ["Color", product.color],
                      ["Fabric", product.fabric],
                      ["Fit", product.fit],
                      ["Category", product.category],
                      ["Occasion", product.occasion?.join(", ")],
                      ["Seller", product.seller],
                    ].filter(([, v]) => v).map(([k, v]) => (
                      <tr key={k}>
                        <td className="detail-key">{k}</td>
                        <td className="detail-val">{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="pd-description">
                  <h4>About this product</h4>
                  <p>{product.description}</p>
                </div>
              </div>
            )}

            {activeTab === "care" && (
              <div className="pd-tab-content">
                <h4 style={{ marginBottom: 12, fontSize: 14 }}>Wash Care Instructions</h4>
                {product.washCare?.length > 0 ? (
                  <ul className="wash-care-list">
                    {product.washCare.map((item, i) => <li key={i}>• {item}</li>)}
                  </ul>
                ) : (
                  <ul className="wash-care-list">
                    <li>• Machine wash cold</li>
                    <li>• Do not bleach</li>
                    <li>• Tumble dry low</li>
                    <li>• Iron on low heat</li>
                  </ul>
                )}
              </div>
            )}

            {activeTab === "reviews" && (
              <div className="pd-tab-content">
                <div className="reviews-header">
                  <div className="reviews-summary">
                    <div className="avg-rating">{product.rating?.toFixed(1) || "0.0"}</div>
                    <div>
                      <div className="stars-display">
                        {[1,2,3,4,5].map(s => (
                          <FaStar key={s} color={s <= Math.round(product.rating || 0) ? "#f0c14b" : "#ddd"} size={16} />
                        ))}
                      </div>
                      <div style={{ color: "var(--gray)", fontSize: 12 }}>{product.numReviews} ratings</div>
                    </div>
                  </div>
                  {isLoggedIn && (
                    <button className="write-review-btn" onClick={() => setShowReviewForm(!showReviewForm)}>
                      Write a Review
                    </button>
                  )}
                </div>

                {showReviewForm && (
                  <div className="review-form">
                    <div className="star-select">
                      {[1,2,3,4,5].map(s => (
                        <button key={s} onClick={() => setReviewRating(s)}>
                          <FaStar color={s <= reviewRating ? "#f0c14b" : "#ddd"} size={24} />
                        </button>
                      ))}
                    </div>
                    <textarea
                      placeholder="Share your experience..."
                      value={reviewText}
                      onChange={e => setReviewText(e.target.value)}
                      className="review-textarea"
                      rows={3}
                    />
                    <button className="btn btn-primary btn-sm" onClick={handleReview}>Submit Review</button>
                  </div>
                )}

                <div className="reviews-list">
                  {product.reviews?.length === 0 && (
                    <p style={{ color: "var(--gray)", fontSize: 14 }}>No reviews yet. Be the first to review!</p>
                  )}
                  {product.reviews?.slice(0, 5).map((review, i) => (
                    <div key={i} className="review-item">
                      <div className="review-header">
                        <div className="reviewer-avatar">{review.name[0]}</div>
                        <div>
                          <div className="reviewer-name">{review.name}</div>
                          <div className="review-stars">
                            {[1,2,3,4,5].map(s => <FaStar key={s} color={s <= review.rating ? "#f0c14b" : "#ddd"} size={12} />)}
                          </div>
                        </div>
                      </div>
                      <p className="review-comment">{review.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Similar Products */}
        {similar.length > 0 && (
          <div className="similar-section">
            <div className="section-header">
              <h2 className="section-title">Similar Products</h2>
            </div>
            <div className="products-grid">
              {similar.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
