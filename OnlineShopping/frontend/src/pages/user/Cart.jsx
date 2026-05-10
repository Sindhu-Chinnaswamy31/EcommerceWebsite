import { useNavigate, Link } from "react-router-dom";
import { FiTrash2, FiPlus, FiMinus, FiArrowRight, FiShoppingBag, FiTag } from "react-icons/fi";
import { useCart } from "../../context/CartContext";
import "./Cart.css";

export default function Cart() {
  const navigate = useNavigate();
  const { cart, cartTotal, cartDiscount, updateQuantity, removeItem, loading } = useCart();
  const items = cart?.items || [];
  const deliveryCharge = cartTotal >= 499 ? 0 : 49;
  const finalAmount = cartTotal + deliveryCharge;

  if (items.length === 0) {
    return (
      <div className="cart-page container">
        <div className="empty-state">
          <div className="empty-icon">🛍️</div>
          <h3>Your bag is empty!</h3>
          <p>Add items to it now.</p>
          <Link to="/products" className="btn btn-primary">Shop Now</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        <h1 className="cart-title">My Bag <span>({items.length} {items.length === 1 ? "item" : "items"})</span></h1>
        <div className="cart-layout">
          {/* Items */}
          <div className="cart-items">
            {items.map(item => {
              const product = item.product;
              if (!product) return null;
              return (
                <div key={item._id} className="cart-item">
                  <div className="cart-item-image" onClick={() => navigate(`/products/${product._id}`)}>
                    <img src={product.images?.[0]?.url} alt={product.name} />
                  </div>
                  <div className="cart-item-info">
                    <div className="cart-item-brand">{product.brand}</div>
                    <div className="cart-item-name">{product.name}</div>
                    <div className="cart-item-meta">
                      <span className="cart-item-size">Size: <strong>{item.size}</strong></span>
                      <span className="cart-item-color">Color: <strong>{product.color}</strong></span>
                    </div>
                    <div className="cart-item-price">
                      <span className="cart-item-final">₹{((item.discountedPrice || item.price) * item.quantity).toLocaleString("en-IN")}</span>
                      {product.discountPercent > 0 && (
                        <>
                          <span className="cart-item-original">₹{(item.price * item.quantity).toLocaleString("en-IN")}</span>
                          <span className="cart-item-off">{product.discountPercent}% OFF</span>
                        </>
                      )}
                    </div>
                    <div className="cart-item-actions">
                      <div className="qty-control">
                        <button onClick={() => updateQuantity(item._id, item.quantity - 1)} disabled={item.quantity <= 1}>
                          <FiMinus size={14} />
                        </button>
                        <span>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item._id, item.quantity + 1)} disabled={item.quantity >= 10}>
                          <FiPlus size={14} />
                        </button>
                      </div>
                      <button className="remove-btn" onClick={() => removeItem(item._id)}>
                        <FiTrash2 size={16} /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="cart-summary">
            <div className="summary-card">
              <h3 className="summary-title">PRICE DETAILS</h3>
              <div className="summary-divider" />
              <div className="summary-row">
                <span>Price ({items.length} items)</span>
                <span>₹{(cartTotal + cartDiscount).toLocaleString("en-IN")}</span>
              </div>
              <div className="summary-row discount">
                <span>Discount</span>
                <span>- ₹{cartDiscount.toLocaleString("en-IN")}</span>
              </div>
              <div className="summary-row">
                <span>Delivery Charges</span>
                <span className={deliveryCharge === 0 ? "free" : ""}>
                  {deliveryCharge === 0 ? "FREE" : `₹${deliveryCharge}`}
                </span>
              </div>
              {deliveryCharge > 0 && (
                <p className="delivery-note">Add ₹{(499 - cartTotal).toLocaleString("en-IN")} more for free delivery</p>
              )}
              <div className="summary-divider" />
              <div className="summary-row total">
                <span>Total Amount</span>
                <span>₹{finalAmount.toLocaleString("en-IN")}</span>
              </div>
              {cartDiscount > 0 && (
                <div className="savings-banner">
                  🎉 You will save ₹{cartDiscount.toLocaleString("en-IN")} on this order
                </div>
              )}
              <button
                className="checkout-btn"
                onClick={() => navigate("/checkout")}
                disabled={loading}
              >
                PLACE ORDER <FiArrowRight />
              </button>
            </div>

            <div className="safe-checkout">
              <FiTag size={14} /> Safe and Secure Payments. Easy returns. 100% Authentic products.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
