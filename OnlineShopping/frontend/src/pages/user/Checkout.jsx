import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiPlus, FiMapPin, FiCreditCard, FiTruck } from "react-icons/fi";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { orderAPI, paymentAPI } from "../../services/api";
import toast from "react-hot-toast";
import "./Checkout.css";

const STEPS = ["Address", "Payment", "Confirm"];

export default function Checkout() {
  const navigate = useNavigate();
  const { cart, cartTotal, cartDiscount, clearCart } = useCart();
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [selectedAddress, setSelectedAddress] = useState(user?.addresses?.find(a => a.isDefault) || user?.addresses?.[0]);
  const [paymentMethod, setPaymentMethod] = useState("razorpay");
  const [loading, setLoading] = useState(false);
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({ name: user?.name || "", phone: user?.phone || "", addressLine1: "", addressLine2: "", city: "", state: "", pincode: "", type: "Home", isDefault: false });

  const deliveryCharge = cartTotal >= 499 ? 0 : 49;
  const totalAmount = cartTotal + deliveryCharge;
  const items = cart?.items || [];

  const handlePlaceOrder = async () => {
    if (!selectedAddress) { toast.error("Please select a delivery address"); return; }
    setLoading(true);
    try {
      const orderData = {
        orderItems: items.map(item => ({
          product: item.product._id,
          name: item.product.name,
          image: item.product.images?.[0]?.url,
          brand: item.product.brand,
          color: item.product.color,
          size: item.size,
          price: item.discountedPrice || item.price,
          quantity: item.quantity,
        })),
        shippingAddress: selectedAddress,
        pricing: {
          subtotal: cartTotal + cartDiscount,
          discount: cartDiscount,
          deliveryCharge,
          totalAmount,
        },
        paymentInfo: { method: paymentMethod },
      };

      if (paymentMethod === "cod") {
        const { data } = await orderAPI.create(orderData);
        navigate(`/order-success/${data.order._id}`);
        return;
      }

      // Razorpay
      const { data: payData } = await paymentAPI.createOrder({ amount: totalAmount });
      const options = {
        key: payData.key,
        amount: payData.order.amount,
        currency: "INR",
        name: "Myntra Clone",
        description: "Women's Fashion",
        order_id: payData.order.id,
        prefill: { name: user.name, email: user.email, contact: user.phone },
        theme: { color: "#FF3F6C" },
        handler: async (response) => {
          try {
            orderData.paymentInfo = {
              method: "razorpay",
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            };
            const { data: orderRes } = await orderAPI.create(orderData);
            await paymentAPI.verify({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              orderId: orderRes.order._id,
            });
            navigate(`/order-success/${orderRes.order._id}`);
          } catch (e) {
            toast.error("Payment verification failed");
          }
        },
        modal: { ondismiss: () => { setLoading(false); toast.error("Payment cancelled"); } },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (e) {
      toast.error(e.response?.data?.message || "Order failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-page">
      <div className="container">
        {/* Steps */}
        <div className="checkout-steps">
          {STEPS.map((s, i) => (
            <div key={s} className={`step ${i <= step ? "active" : ""}`}>
              <div className="step-num">{i < step ? "✓" : i + 1}</div>
              <span>{s}</span>
              {i < STEPS.length - 1 && <div className="step-line" />}
            </div>
          ))}
        </div>

        <div className="checkout-layout">
          <div className="checkout-main">
            {/* Step 0: Address */}
            <div className={`checkout-section ${step !== 0 ? "collapsed" : ""}`}>
              <div className="section-head" onClick={() => step > 0 && setStep(0)}>
                <FiMapPin size={18} color="var(--pink)" />
                <h3>Delivery Address</h3>
                {step > 0 && <span className="edit-link">Change</span>}
              </div>

              {step === 0 && (
                <div className="section-body">
                  {user?.addresses?.map(addr => (
                    <label key={addr._id} className={`address-card ${selectedAddress?._id === addr._id ? "selected" : ""}`}>
                      <input type="radio" name="address" checked={selectedAddress?._id === addr._id} onChange={() => setSelectedAddress(addr)} />
                      <div className="address-details">
                        <div className="address-header">
                          <span className="address-name">{addr.name}</span>
                          <span className="address-type badge badge-gray">{addr.type}</span>
                          {addr.isDefault && <span className="badge badge-pink">Default</span>}
                        </div>
                        <p className="address-text">{addr.addressLine1}{addr.addressLine2 ? ", " + addr.addressLine2 : ""}</p>
                        <p className="address-text">{addr.city}, {addr.state} - {addr.pincode}</p>
                        <p className="address-phone">📞 {addr.phone}</p>
                      </div>
                    </label>
                  ))}

                  <button className="add-address-btn" onClick={() => setShowAddAddress(!showAddAddress)}>
                    <FiPlus size={16} /> Add New Address
                  </button>

                  {showAddAddress && (
                    <div className="add-address-form">
                      <div className="form-grid">
                        {[["name","Full Name"],["phone","Phone Number"],["addressLine1","Address Line 1"],["addressLine2","Address Line 2 (optional)"],["city","City"],["state","State"],["pincode","Pincode"]].map(([key, label]) => (
                          <div key={key} className={`form-group ${key === "addressLine1" || key === "addressLine2" ? "full-width" : ""}`}>
                            <label className="form-label">{label}</label>
                            <input className="form-input" value={newAddress[key]} onChange={e => setNewAddress(a => ({ ...a, [key]: e.target.value }))} />
                          </div>
                        ))}
                      </div>
                      <button className="btn btn-primary btn-sm" onClick={() => {
                        if (!newAddress.name || !newAddress.phone || !newAddress.addressLine1 || !newAddress.city || !newAddress.state || !newAddress.pincode) {
                          toast.error("Please fill all required fields"); return;
                        }
                        setSelectedAddress({ ...newAddress, _id: Date.now().toString() });
                        setShowAddAddress(false);
                        toast.success("Address added!");
                      }}>Save Address</button>
                    </div>
                  )}

                  <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => { if (!selectedAddress) { toast.error("Select an address"); return; } setStep(1); }}>
                    Continue to Payment
                  </button>
                </div>
              )}
            </div>

            {/* Step 1: Payment */}
            <div className={`checkout-section ${step !== 1 ? "collapsed" : ""}`}>
              <div className="section-head" onClick={() => step > 1 && setStep(1)}>
                <FiCreditCard size={18} color="var(--pink)" />
                <h3>Payment Method</h3>
                {step > 1 && <span className="edit-link">Change</span>}
              </div>
              {step === 1 && (
                <div className="section-body">
                  {[
                    { value: "razorpay", label: "Pay Online", desc: "Cards, UPI, Net Banking, Wallets", icon: "💳" },
                    { value: "cod", label: "Cash on Delivery", desc: "Pay when you receive your order", icon: "💵" },
                  ].map(opt => (
                    <label key={opt.value} className={`payment-option ${paymentMethod === opt.value ? "selected" : ""}`}>
                      <input type="radio" name="payment" value={opt.value} checked={paymentMethod === opt.value} onChange={() => setPaymentMethod(opt.value)} />
                      <span className="payment-icon">{opt.icon}</span>
                      <div>
                        <div className="payment-label">{opt.label}</div>
                        <div className="payment-desc">{opt.desc}</div>
                      </div>
                    </label>
                  ))}
                  <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setStep(2)}>
                    Continue to Review
                  </button>
                </div>
              )}
            </div>

            {/* Step 2: Confirm */}
            {step === 2 && (
              <div className="checkout-section">
                <div className="section-head">
                  <FiTruck size={18} color="var(--pink)" />
                  <h3>Order Summary</h3>
                </div>
                <div className="section-body">
                  {items.map(item => (
                    <div key={item._id} className="order-item-row">
                      <img src={item.product?.images?.[0]?.url} alt="" className="order-item-img" />
                      <div className="order-item-info">
                        <div className="order-item-brand">{item.product?.brand}</div>
                        <div className="order-item-name">{item.product?.name}</div>
                        <div className="order-item-meta">Size: {item.size} | Qty: {item.quantity}</div>
                      </div>
                      <div className="order-item-price">₹{((item.discountedPrice || item.price) * item.quantity).toLocaleString("en-IN")}</div>
                    </div>
                  ))}
                  <button className="btn btn-primary btn-full btn-lg" style={{ marginTop: 20 }} onClick={handlePlaceOrder} disabled={loading}>
                    {loading ? "Processing..." : `Place Order • ₹${totalAmount.toLocaleString("en-IN")}`}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Price Summary */}
          <div className="checkout-summary">
            <div className="summary-card">
              <h3 className="summary-title">PRICE DETAILS</h3>
              <div className="summary-divider" />
              <div className="summary-row"><span>Price ({items.length} items)</span><span>₹{(cartTotal + cartDiscount).toLocaleString("en-IN")}</span></div>
              <div className="summary-row discount"><span>Discount</span><span>- ₹{cartDiscount.toLocaleString("en-IN")}</span></div>
              <div className="summary-row"><span>Delivery Charges</span><span className={deliveryCharge === 0 ? "free" : ""}>{deliveryCharge === 0 ? "FREE" : `₹${deliveryCharge}`}</span></div>
              <div className="summary-divider" />
              <div className="summary-row total"><span>Total Amount</span><span>₹{totalAmount.toLocaleString("en-IN")}</span></div>
              {cartDiscount > 0 && <div className="savings-banner">🎉 You save ₹{cartDiscount.toLocaleString("en-IN")}</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
