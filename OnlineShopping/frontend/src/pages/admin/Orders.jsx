import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiSearch, FiEdit2, FiEye } from "react-icons/fi";
import { orderAPI } from "../../services/api";
import AdminLayout from "../../components/admin/AdminLayout";
import Loader from "../../components/common/Loader";
import toast from "react-hot-toast";

const STATUS_LIST = ["Placed","Confirmed","Processing","Shipped","Out for Delivery","Delivered","Cancelled","Return Initiated","Refunded"];
const STATUS_COLORS = {
  Placed:"#ff9800", Confirmed:"#2196f3", Processing:"#9c27b0",
  Shipped:"#1976d2", "Out for Delivery":"#ff5722", Delivered:"#4caf50",
  Cancelled:"#f44336", "Return Initiated":"#ff5722", Refunded:"#607d8b",
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [editModal, setEditModal] = useState(null); // { order }
  const [newStatus, setNewStatus] = useState("");
  const [trackingId, setTrackingId] = useState("");
  const [location, setLocation] = useState("");
  const [updating, setUpdating] = useState(false);

  const fetchOrders = async (pg = 1) => {
    setLoading(true);
    try {
      const params = { page: pg, limit: 20 };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const { data } = await orderAPI.getAll(params);
      setOrders(data.orders);
      setTotal(data.total);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(1); }, [search, statusFilter]);

  const openEdit = (order) => {
    setEditModal(order);
    setNewStatus(order.orderStatus);
    setTrackingId(order.trackingId || "");
    setLocation("");
  };

  const handleStatusUpdate = async () => {
    if (!newStatus) return;
    setUpdating(true);
    try {
      await orderAPI.updateStatus(editModal._id, {
        status: newStatus,
        trackingId: trackingId || undefined,
        location: location || undefined,
      });
      toast.success(`Order status updated to "${newStatus}"!`);
      setEditModal(null);
      fetchOrders(page);
    } catch (e) {
      toast.error(e.response?.data?.message || "Update failed");
    } finally { setUpdating(false); }
  };

  return (
    <AdminLayout title="Orders">
      <div className="admin-table-wrap">
        <div className="admin-table-header">
          <span className="admin-table-title">All Orders ({total})</span>
          <div className="admin-filters">
            <input
              className="admin-search"
              placeholder="Search by invoice #..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <select className="admin-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="">All Status</option>
              {STATUS_LIST.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        {loading ? <Loader fullPage={false} /> : (
          <div style={{ overflowX: "auto" }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr><td colSpan={8} style={{ textAlign: "center", padding: 40, color: "var(--mid-gray)" }}>No orders found</td></tr>
                ) : orders.map(order => (
                  <tr key={order._id}>
                    <td>
                      <span style={{ fontWeight: 700, color: "var(--pink)", fontSize: 12 }}>#{order.invoiceNumber}</span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{order.user?.name || "N/A"}</div>
                      <div style={{ fontSize: 11, color: "var(--mid-gray)" }}>{order.user?.email}</div>
                      <div style={{ fontSize: 11, color: "var(--mid-gray)" }}>{order.user?.phone}</div>
                    </td>
                    <td>
                      <div style={{ fontSize: 12 }}>{order.orderItems?.length} item(s)</div>
                      <div style={{ fontSize: 11, color: "var(--mid-gray)" }}>
                        {order.orderItems?.slice(0,1).map(i => i.name?.slice(0,20)+"...")}
                      </div>
                    </td>
                    <td style={{ fontWeight: 700 }}>₹{order.pricing?.totalAmount?.toLocaleString("en-IN")}</td>
                    <td>
                      <div style={{ fontSize: 12, textTransform: "capitalize" }}>{order.paymentInfo?.method}</div>
                      <span style={{ fontSize: 10, fontWeight: 700, color: order.paymentInfo?.status === "paid" ? "var(--green)" : "var(--orange)", textTransform: "uppercase" }}>
                        {order.paymentInfo?.status}
                      </span>
                    </td>
                    <td>
                      <span style={{ background: (STATUS_COLORS[order.orderStatus] || "#999") + "22", color: STATUS_COLORS[order.orderStatus] || "#999", padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, whiteSpace: "nowrap" }}>
                        {order.orderStatus}
                      </span>
                    </td>
                    <td style={{ fontSize: 12, color: "var(--mid-gray)" }}>
                      {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      <button className="action-btn edit" onClick={() => openEdit(order)}>
                        <FiEdit2 size={11} /> Update
                      </button>
                      <Link to={`/orders/${order._id}`} target="_blank" className="action-btn view">
                        <FiEye size={11} /> View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {total > 20 && (
          <div style={{ display: "flex", justifyContent: "center", gap: 8, padding: 16 }}>
            {Array.from({ length: Math.ceil(total / 20) }, (_, i) => (
              <button key={i} onClick={() => { setPage(i+1); fetchOrders(i+1); }}
                style={{ width: 32, height: 32, borderRadius: "50%", border: "1.5px solid", borderColor: page === i+1 ? "var(--pink)" : "var(--light-gray)", background: page === i+1 ? "var(--pink)" : "white", color: page === i+1 ? "white" : "var(--dark-gray)", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
                {i+1}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Update Status Modal */}
      {editModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 16 }}>
          <div style={{ background: "white", borderRadius: "var(--radius-lg)", padding: 32, maxWidth: 480, width: "100%", boxShadow: "var(--shadow-lg)" }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Update Order Status</h3>
            <p style={{ color: "var(--gray)", fontSize: 13, marginBottom: 24 }}>Order #{editModal.invoiceNumber} • {editModal.user?.name}</p>

            <div className="form-group">
              <label className="form-label">New Status</label>
              <select className="form-input form-select" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                {STATUS_LIST.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Tracking ID (optional)</label>
              <input className="form-input" value={trackingId} onChange={e => setTrackingId(e.target.value)} placeholder="e.g. DTDC1234567890" />
            </div>

            <div className="form-group">
              <label className="form-label">Location / Note (optional)</label>
              <input className="form-input" value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. Mumbai Hub" />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 8 }}>
              <button className="btn btn-outline" onClick={() => setEditModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleStatusUpdate} disabled={updating}>
                {updating ? "Updating..." : "Update Status"}
              </button>
            </div>
            <p style={{ fontSize: 11, color: "var(--mid-gray)", marginTop: 12, textAlign: "center" }}>
              📧 Email & 📱 SMS will be sent to the customer automatically
            </p>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
