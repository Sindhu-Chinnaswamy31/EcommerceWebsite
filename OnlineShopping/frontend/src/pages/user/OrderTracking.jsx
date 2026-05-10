import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { FiPackage, FiTruck, FiCheck, FiMapPin, FiChevronRight } from "react-icons/fi";
import { orderAPI } from "../../services/api";
import Loader from "../../components/common/Loader";
import "./OrderTracking.css";

const STATUS_STEPS = ["Placed", "Confirmed", "Processing", "Shipped", "Out for Delivery", "Delivered"];

export default function OrderTracking() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderAPI.getOne(id)
      .then(({ data }) => setOrder(data.order))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loader />;
  if (!order) return <div className="container" style={{ padding: "60px 0", textAlign: "center" }}>Order not found</div>;

  const currentStep = STATUS_STEPS.indexOf(order.orderStatus);
  const isCancelled = order.orderStatus === "Cancelled";

  return (
    <div className="tracking-page">
      <div className="container">
        <div className="tracking-header">
          <div>
            <h1 className="tracking-title">Order #{order.invoiceNumber}</h1>
            <p className="tracking-date">{new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
          </div>
          <span className={`order-status-badge status-${order.orderStatus.replace(/\s/g, "").toLowerCase()}`}>
            {order.orderStatus}
          </span>
        </div>

        <div className="tracking-layout">
          <div className="tracking-main">
            {/* Progress Bar */}
            {!isCancelled && (
              <div className="tracking-card">
                <h3 className="tracking-card-title">Tracking Progress</h3>
                {order.estimatedDelivery && (
                  <p style={{ fontSize: 13, color: "var(--gray)", marginBottom: 20 }}>
                    Estimated Delivery: <strong style={{ color: "var(--black)" }}>
                      {new Date(order.estimatedDelivery).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
                    </strong>
                  </p>
                )}
                <div className="tracking-steps">
                  {STATUS_STEPS.map((status, idx) => {
                    const done = currentStep >= idx;
                    const current = currentStep === idx;
                    return (
                      <div key={status} className={`tracking-step ${done ? "done" : ""} ${current ? "current" : ""}`}>
                        <div className="step-icon-wrap">
                          <div className="step-icon">
                            {done ? <FiCheck size={14} /> : idx === 3 ? <FiTruck size={14} /> : <FiPackage size={14} />}
                          </div>
                          {idx < STATUS_STEPS.length - 1 && <div className="step-connector" />}
                        </div>
                        <div className="step-info">
                          <div className="step-label">{status}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Timeline */}
            <div className="tracking-card">
              <h3 className="tracking-card-title">Order Timeline</h3>
              <div className="timeline">
                {[...order.trackingHistory].reverse().map((event, i) => (
                  <div key={i} className="timeline-event">
                    <div className="timeline-dot" />
                    <div className="timeline-content">
                      <div className="timeline-status">{event.status}</div>
                      <div className="timeline-desc">{event.description}</div>
                      {event.location && <div className="timeline-location"><FiMapPin size={11} /> {event.location}</div>}
                      <div className="timeline-time">{new Date(event.timestamp).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Items */}
            <div className="tracking-card">
              <h3 className="tracking-card-title">Order Items</h3>
              {order.orderItems.map((item, i) => (
                <div key={i} className="order-item-row" style={{ display: "flex", gap: 12, padding: "12px 0", borderBottom: "1px solid var(--bg-gray)", alignItems: "center" }}>
                  <img src={item.image} alt={item.name} style={{ width: 60, height: 75, objectFit: "cover", borderRadius: "var(--radius-sm)" }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{item.brand}</div>
                    <div style={{ fontSize: 13, color: "var(--gray)" }}>{item.name}</div>
                    <div style={{ fontSize: 12, color: "var(--mid-gray)", marginTop: 4 }}>Size: {item.size} | Qty: {item.quantity}</div>
                  </div>
                  <div style={{ fontWeight: 700 }}>₹{(item.price * item.quantity).toLocaleString("en-IN")}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <div className="tracking-sidebar">
            {/* Shipping */}
            <div className="tracking-card">
              <h3 className="tracking-card-title">Delivery Address</h3>
              <div style={{ fontSize: 14, lineHeight: 1.8 }}>
                <div style={{ fontWeight: 700 }}>{order.shippingAddress?.name}</div>
                <div style={{ color: "var(--gray)", fontSize: 13 }}>
                  {order.shippingAddress?.addressLine1}<br />
                  {order.shippingAddress?.addressLine2 && <>{order.shippingAddress.addressLine2}<br /></>}
                  {order.shippingAddress?.city}, {order.shippingAddress?.state}<br />
                  {order.shippingAddress?.pincode}<br />
                  📞 {order.shippingAddress?.phone}
                </div>
              </div>
            </div>

            {/* Payment */}
            <div className="tracking-card">
              <h3 className="tracking-card-title">Payment Info</h3>
              <div className="summary-row"><span>Method</span><span style={{ textTransform: "capitalize" }}>{order.paymentInfo?.method}</span></div>
              <div className="summary-row"><span>Status</span><span style={{ color: order.paymentInfo?.status === "paid" ? "var(--green)" : "var(--orange)", fontWeight: 600, textTransform: "capitalize" }}>{order.paymentInfo?.status}</span></div>
              <div className="summary-divider" />
              <div className="summary-row"><span>Subtotal</span><span>₹{order.pricing?.subtotal?.toLocaleString("en-IN")}</span></div>
              <div className="summary-row"><span>Discount</span><span style={{ color: "var(--green)" }}>-₹{order.pricing?.discount?.toLocaleString("en-IN")}</span></div>
              <div className="summary-row"><span>Delivery</span><span>{order.pricing?.deliveryCharge === 0 ? "FREE" : `₹${order.pricing?.deliveryCharge}`}</span></div>
              <div className="summary-divider" />
              <div className="summary-row" style={{ fontWeight: 700, fontSize: 15 }}><span>Total</span><span>₹{order.pricing?.totalAmount?.toLocaleString("en-IN")}</span></div>
            </div>

            {["Placed", "Confirmed"].includes(order.orderStatus) && (
              <button
                className="btn btn-outline btn-full"
                style={{ marginTop: 8, borderColor: "#e74c3c", color: "#e74c3c" }}
                onClick={async () => {
                  const reason = window.prompt("Reason for cancellation?");
                  if (!reason) return;
                  try {
                    await orderAPI.cancel(order._id, { reason });
                    window.location.reload();
                  } catch (e) { alert(e.response?.data?.message || "Failed to cancel"); }
                }}
              >
                Cancel Order
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
