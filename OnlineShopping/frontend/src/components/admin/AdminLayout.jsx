import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiGrid, FiPackage, FiShoppingBag, FiUsers, FiLogOut, FiMenu, FiX, FiTrendingUp, FiPlusCircle } from "react-icons/fi";
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import "./Admin.css";

const NAV_ITEMS = [
  { to: "/admin/dashboard", icon: FiGrid, label: "Dashboard" },
  { to: "/admin/products", icon: FiPackage, label: "Products" },
  { to: "/admin/products/add", icon: FiPlusCircle, label: "Add Product" },
  { to: "/admin/orders", icon: FiShoppingBag, label: "Orders" },
  { to: "/admin/users", icon: FiUsers, label: "Users" },
];

export default function AdminLayout({ children, title }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => { logout(); navigate("/"); };

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? "open" : "collapsed"}`}>
        <div className="admin-logo">
          <span className="logo-icon">👗</span>
          {sidebarOpen && <span className="logo-text">Admin Panel</span>}
        </div>

        <nav className="admin-nav">
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
            <Link
              key={to}
              to={to}
              className={`admin-nav-item ${pathname === to ? "active" : ""}`}
              title={!sidebarOpen ? label : ""}
            >
              <Icon size={18} />
              {sidebarOpen && <span>{label}</span>}
            </Link>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <Link to="/" className="admin-nav-item" title="View Store">
            🛍️ {sidebarOpen && <span>View Store</span>}
          </Link>
          <button className="admin-nav-item logout" onClick={handleLogout} title="Logout">
            <FiLogOut size={18} />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="admin-main">
        {/* Top Bar */}
        <header className="admin-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
              {sidebarOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>
            <h1 className="admin-page-title">{title}</h1>
          </div>
          <div className="admin-user">
            <div className="admin-avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700 }}>{user?.name}</div>
              <div style={{ fontSize: 11, color: "var(--mid-gray)" }}>Administrator</div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="admin-content">
          {children}
        </main>
      </div>
    </div>
  );
}
