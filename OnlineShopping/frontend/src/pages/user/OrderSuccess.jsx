// OrderSuccess.jsx
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { orderAPI } from "../../services/api";

export function OrderSuccess() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  useEffect(() => {
    orderAPI.getOne(id).then(({ data }) => setOrder(data.order)).catch(() => {});
  }, [id]);
  return (
    <div style={{ textAlign: "center", padding: "80px 24px" }}>
      <div style={{ fontSize: 80, marginBottom: 24 }}>🎉</div>
      <h1 style={{ fontFamily: "var(--font-display)", fontSize: "2.5rem", color: "var(--black)", marginBottom: 8 }}>Order Placed!</h1>
      <p style={{ color: "var(--gray)", fontSize: 16, marginBottom: 4 }}>Thank you for shopping with us!</p>
      {order && <p style={{ color: "var(--gray)", fontSize: 14, marginBottom: 32 }}>Order ID: <strong>#{order.invoiceNumber}</strong></p>}
      <p style={{ color: "var(--dark-gray)", fontSize: 14, marginBottom: 32 }}>
        📧 Order confirmation sent to your email<br />
        📱 SMS notification sent to your phone
      </p>
      <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
        <Link to={`/orders/${id}`} className="btn btn-primary">Track Order</Link>
        <Link to="/products" className="btn btn-outline">Continue Shopping</Link>
      </div>
    </div>
  );
}
export default OrderSuccess;
