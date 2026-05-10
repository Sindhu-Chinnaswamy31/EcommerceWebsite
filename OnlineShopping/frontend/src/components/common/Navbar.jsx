import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { FiSearch, FiHeart, FiShoppingBag, FiUser, FiChevronDown, FiMenu, FiX, FiLogOut, FiPackage, FiHome } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import "./Navbar.css";

const CATEGORIES = [
  { name: "Kurtas & Suits", icon: "👗" },
  { name: "Sarees", icon: "🥻" },
  { name: "Dresses", icon: "👘" },
  { name: "Tops & T-Shirts", icon: "👚" },
  { name: "Jeans", icon: "👖" },
  { name: "Western Wear", icon: "✨" },
  { name: "Ethnic Wear", icon: "🌺" },
  { name: "Lehengas", icon: "💃" },
];

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [search, setSearch] = useState("");
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobile, setShowMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setShowMobile(false);
  }, [location]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/search?keyword=${encodeURIComponent(search.trim())}`);
      setSearch("");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
    setShowUserMenu(false);
  };

  return (
    <nav className={`navbar ${scrolled ? "scrolled" : ""}`}>
      <div className="navbar-top">
        <div className="navbar-inner">
          {/* Logo */}
          <Link to="/" className="logo">
            <span className="logo-text">myntra</span>
            <span className="logo-sub">clone</span>
          </Link>

          {/* Category Nav */}
          <div className="cat-nav desktop-only">
            {CATEGORIES.map(cat => (
              <Link
                key={cat.name}
                to={`/category/${encodeURIComponent(cat.name)}`}
                className="cat-link"
              >
                {cat.name}
              </Link>
            ))}
          </div>

          {/* Search */}
          <form className="search-form" onSubmit={handleSearch}>
            <FiSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search for products, brands..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
          </form>

          {/* Actions */}
          <div className="nav-actions">
            {/* User */}
            <div className="nav-action-item" ref={userMenuRef}>
              <button
                className="nav-btn"
                onClick={() => user ? setShowUserMenu(!showUserMenu) : navigate("/login")}
              >
                <FiUser size={20} />
                <span className="nav-btn-label">{user ? user.name.split(" ")[0] : "Profile"}</span>
                {user && <FiChevronDown size={12} />}
              </button>
              {showUserMenu && user && (
                <div className="user-dropdown">
                  <div className="dropdown-header">
                    <div className="dropdown-name">{user.name}</div>
                    <div className="dropdown-email">{user.email}</div>
                  </div>
                  <div className="dropdown-divider" />
                  <Link to="/profile" className="dropdown-item" onClick={() => setShowUserMenu(false)}>
                    <FiUser size={15} /> My Profile
                  </Link>
                  <Link to="/orders" className="dropdown-item" onClick={() => setShowUserMenu(false)}>
                    <FiPackage size={15} /> My Orders
                  </Link>
                  <Link to="/wishlist" className="dropdown-item" onClick={() => setShowUserMenu(false)}>
                    <FiHeart size={15} /> Wishlist
                  </Link>
                  {isAdmin && (
                    <>
                      <div className="dropdown-divider" />
                      <Link to="/admin/dashboard" className="dropdown-item admin-item" onClick={() => setShowUserMenu(false)}>
                        🛡️ Admin Panel
                      </Link>
                    </>
                  )}
                  <div className="dropdown-divider" />
                  <button className="dropdown-item logout-item" onClick={handleLogout}>
                    <FiLogOut size={15} /> Logout
                  </button>
                </div>
              )}
            </div>

            {/* Wishlist */}
            <Link to="/wishlist" className="nav-btn">
              <FiHeart size={20} />
              <span className="nav-btn-label">Wishlist</span>
            </Link>

            {/* Cart */}
            <Link to="/cart" className="nav-btn cart-btn">
              <div className="cart-icon-wrap">
                <FiShoppingBag size={20} />
                {cartCount > 0 && <span className="cart-badge">{cartCount > 9 ? "9+" : cartCount}</span>}
              </div>
              <span className="nav-btn-label">Bag</span>
            </Link>

            {/* Mobile menu toggle */}
            <button className="mobile-menu-btn" onClick={() => setShowMobile(!showMobile)}>
              {showMobile ? <FiX size={22} /> : <FiMenu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {showMobile && (
        <div className="mobile-menu">
          <div className="mobile-categories">
            <p className="mobile-cat-title">Shop by Category</p>
            {CATEGORIES.map(cat => (
              <Link key={cat.name} to={`/category/${encodeURIComponent(cat.name)}`} className="mobile-cat-link">
                <span>{cat.icon}</span> {cat.name}
              </Link>
            ))}
          </div>
          <div className="mobile-actions">
            {user ? (
              <>
                <Link to="/profile" className="mobile-action-link"><FiUser /> My Profile</Link>
                <Link to="/orders" className="mobile-action-link"><FiPackage /> My Orders</Link>
                <Link to="/wishlist" className="mobile-action-link"><FiHeart /> Wishlist</Link>
                {isAdmin && <Link to="/admin/dashboard" className="mobile-action-link">🛡️ Admin Panel</Link>}
                <button className="mobile-action-link logout" onClick={handleLogout}><FiLogOut /> Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-primary btn-full">Login</Link>
                <Link to="/register" className="btn btn-outline btn-full" style={{ marginTop: 8 }}>Register</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
