import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiDollarSign, FiShoppingBag, FiUsers, FiPackage, FiTrendingUp, FiArrowUpRight } from "react-icons/fi";
import { adminAPI } from "../../services/api";
import AdminLayout from "../../components/admin/AdminLayout";
import Loader from "../../components/common/Loader";
import "../../components/admin/Admin.css";

const STATUS_COLORS = {
  Placed: "#ff9800", Confirmed: "#2196f3", Processing: "#9c27b0",
  Shipped: "#1976d2", "Out for Delivery": "#ff5722",
  Delivered: "#4caf50", Cancelled: "#f44336",
};

function MiniBarChart({ data }) {
  if (!data?.length) return <p style={{ color: "var(--mid-gray)", fontSize: 13 }}>No data yet</p>;
  const max = Math.max(...data.map(d => d.revenue));
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 80 }}>
      {data.slice(-14).map((d, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
          <div
            style={{
              width: "100%", borderRadius: "3px 3px 0 0",
              background: "linear-gradient(180deg, #FF3F6C, #FF6B35)",
              height: max > 0 ? `${(d.revenue / max) * 70}px` : "4px",
              minHeight: 4,
              transition: "height 0.3s ease"
            }}
            title={`₹${d.revenue?.toLocaleString("en-IN")} on ${d._id}`}
          />
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard()
      .then(({ data: d }) => setData(d))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <AdminLayout title="Dashboard">
      <Loader fullPage={false} />
    </AdminLayout>
  );

  const { stats, recentOrders = [], topProducts = [], ordersByStatus = [], revenueByDay = [] } = data || {};

  const statCards = [
    { label: "Total Revenue", value: `₹${(stats?.totalRevenue || 0).toLocaleString("en-IN")}`, icon: "💰", bg: "#fff0f3", change: `+${stats?.revenueGrowth || 0}% this month`, up: true },
    { label: "Total Orders", value: stats?.totalOrders || 0, icon: "🛍️", bg: "#f0f7ff", change: `${stats?.monthOrders || 0} this month`, up: true },
    { label: "Total Users", value: stats?.totalUsers || 0, icon: "👥", bg: "#f0fff4", change: `+${stats?.newUsersThisMonth || 0} this month`, up: true },
    { label: "Active Products", value: stats?.totalProducts || 0, icon: "👗", bg: "#fffbf0", change: "In catalog", up: true },
  ];

  return (
    <AdminLayout title="Dashboard">
      {/* Stat Cards */}
      <div className="stat-cards">
        {statCards.map(card => (
          <div key={card.label} className="stat-card">
            <div className="stat-icon" style={{ background: card.bg }}>
              <span>{card.icon}</span>
            </div>
            <div className="stat-info">
              <div className="stat-value">{card.value}</div>
              <div className="stat-label">{card.label}</div>
              <div className={`stat-change ${card.up ? "up" : "down"}`}>
                {card.up ? "↑" : "↓"} {card.change}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid" style={{ marginBottom: 20 }}>
        {/* Revenue Chart */}
        <div className="chart-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 className="chart-title" style={{ margin: 0 }}>Revenue (Last 14 Days)</h3>
            <span style={{ fontSize: 12, color: "var(--gray)" }}>₹{(stats?.monthRevenue || 0).toLocaleString("en-IN")} this month</span>
          </div>
          <MiniBarChart data={revenueByDay} />
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 10, color: "var(--mid-gray)" }}>
            {revenueByDay.slice(-14).filter((_, i) => i % 3 === 0).map((d, i) => (
              <span key={i}>{d._id?.slice(5)}</span>
            ))}
          </div>
        </div>

        {/* Order Status */}
        <div className="chart-card">
          <h3 className="chart-title">Orders by Status</h3>
          {ordersByStatus.length === 0 ? (
            <p style={{ color: "var(--mid-gray)", fontSize: 13 }}>No orders yet</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {ordersByStatus.map(({ _id: status, count }) => (
                <div key={status}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: "var(--dark-gray)" }}>{status}</span>
                    <span style={{ fontSize: 12, fontWeight: 700 }}>{count}</span>
                  </div>
                  <div style={{ height: 6, background: "var(--bg-gray)", borderRadius: 3, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${Math.min((count / (stats?.totalOrders || 1)) * 100, 100)}%`, background: STATUS_COLORS[status] || "var(--pink)", borderRadius: 3, transition: "width 0.5s ease" }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders + Top Products */}
      <div className="dashboard-grid">
        {/* Recent Orders */}
        <div className="admin-table-wrap">
          <div className="admin-table-header">
            <span className="admin-table-title">Recent Orders</span>
            <Link to="/admin/orders" style={{ fontSize: 12, color: "var(--pink)", fontWeight: 700 }}>View All →</Link>
          </div>
          {recentOrders.length === 0 ? (
            <div style={{ padding: 32, textAlign: "center", color: "var(--mid-gray)" }}>No orders yet</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map(order => (
                  <tr key={order._id}>
                    <td>
                      <Link to={`/orders/${order._id}`} style={{ color: "var(--pink)", fontWeight: 600 }}>
                        #{order.invoiceNumber}
                      </Link>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{order.user?.name || "N/A"}</div>
                      <div style={{ fontSize: 11, color: "var(--mid-gray)" }}>{order.user?.email}</div>
                    </td>
                    <td style={{ fontWeight: 700 }}>₹{order.pricing?.totalAmount?.toLocaleString("en-IN")}</td>
                    <td>
                      <span style={{ background: (STATUS_COLORS[order.orderStatus] || "#999") + "22", color: STATUS_COLORS[order.orderStatus] || "#999", padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700 }}>
                        {order.orderStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Top Products */}
        <div className="admin-table-wrap">
          <div className="admin-table-header">
            <span className="admin-table-title">Top Selling</span>
            <Link to="/admin/products" style={{ fontSize: 12, color: "var(--pink)", fontWeight: 700 }}>View All →</Link>
          </div>
          {topProducts.length === 0 ? (
            <div style={{ padding: 32, textAlign: "center", color: "var(--mid-gray)" }}>No products yet</div>
          ) : (
            <div style={{ padding: "0 4px" }}>
              {topProducts.map((p, i) => (
                <div key={p._id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderBottom: "1px solid var(--bg-gray)" }}>
                  <span style={{ width: 20, height: 20, borderRadius: "50%", background: i === 0 ? "#FFD700" : i === 1 ? "#C0C0C0" : i === 2 ? "#CD7F32" : "var(--bg-gray)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, flexShrink: 0 }}>{i + 1}</span>
                  <img src={p.images?.[0]?.url || "https://via.placeholder.com/40x50"} alt={p.name} style={{ width: 36, height: 45, objectFit: "cover", borderRadius: "var(--radius-sm)", flexShrink: 0 }} />
                  <div style={{ flex: 1, overflow: "hidden" }}>
                    <div style={{ fontWeight: 700, fontSize: 12, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</div>
                    <div style={{ fontSize: 11, color: "var(--mid-gray)" }}>{p.soldCount} sold • ₹{p.discountedPrice?.toLocaleString("en-IN")}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
