import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiPackage, FiChevronRight } from "react-icons/fi";
import { orderAPI } from "../../services/api";
import Loader from "../../components/common/Loader";

const STATUS_COLORS = {
  Placed: "#ff9800", Confirmed: "#2196f3", Processing: "#9c27b0",
  Shipped: "#1976d2", "Out for Delivery": "#ff5722", Delivered: "#4caf50",
  Cancelled: "#f44336", Refunded: "#607d8b",
};

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    orderAPI.getMyOrders({ limit: 50 })
      .then(({ data }) => setOrders(data.orders))
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter ? orders.filter(o => o.orderStatus === filter) : orders;

  if (loading) return <Loader />;

  return (
    <div style={{ padding: "24px 0 60px" }}>
      <div className="container">
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: 24 }}>My Orders</h1>

        {/* Filter Chips */}
        <div className="chips" style={{ marginBottom: 24 }}>
          {["", "Delivered", "Shipped", "Processing", "Cancelled"].map(s => (
            <button key={s} className={`chip ${filter === s ? "active" : ""}`} onClick={() => setFilter(s)}>
              {s || "All Orders"}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><FiPackage size={64} color="var(--light-gray)" /></div>
            <h3>No orders found</h3>
            <p>You haven't placed any orders yet</p>
            <Link to="/products" className="btn btn-primary">Start Shopping</Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {filtered.map(order => (
              <div key={order._id} style={{ background: "white", border: "1px solid var(--bg-gray)", borderRadius: "var(--radius)", padding: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>Order #{order.invoiceNumber}</div>
                    <div style={{ color: "var(--gray)", fontSize: 12, marginTop: 2 }}>
                      {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                    </div>
                  </div>
                  <span style={{ background: STATUS_COLORS[order.orderStatus] + "20", color: STATUS_COLORS[order.orderStatus], padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 700 }}>
                    {order.orderStatus}
                  </span>
                </div>

                {order.orderItems.slice(0, 2).map((item, i) => (
                  <div key={i} style={{ display: "flex", gap: 12, marginBottom: 8 }}>
                    <img src={item.image} alt={item.name} style={{ width: 56, height: 70, objectFit: "cover", borderRadius: "var(--radius-sm)", flexShrink: 0 }} />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>{item.brand}</div>
                      <div style={{ fontSize: 12, color: "var(--gray)" }}>{item.name}</div>
                      <div style={{ fontSize: 12, color: "var(--mid-gray)" }}>Size: {item.size} | Qty: {item.quantity}</div>
                      <div style={{ fontWeight: 700, fontSize: 13, marginTop: 2 }}>₹{(item.price * item.quantity).toLocaleString("en-IN")}</div>
                    </div>
                  </div>
                ))}
                {order.orderItems.length > 2 && (
                  <p style={{ fontSize: 12, color: "var(--gray)", marginBottom: 8 }}>+{order.orderItems.length - 2} more items</p>
                )}

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--bg-gray)", paddingTop: 12, marginTop: 8 }}>
                  <span style={{ fontWeight: 700 }}>Total: ₹{order.pricing?.totalAmount?.toLocaleString("en-IN")}</span>
                  <Link to={`/orders/${order._id}`} style={{ display: "flex", alignItems: "center", gap: 4, color: "var(--pink)", fontSize: 13, fontWeight: 700 }}>
                    Track Order <FiChevronRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
