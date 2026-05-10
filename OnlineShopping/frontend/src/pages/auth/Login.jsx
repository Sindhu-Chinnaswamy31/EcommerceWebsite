import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff, FiMail, FiLock } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";
import "./Auth.css";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.email) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Enter a valid email";
    if (!form.password) e.password = "Password is required";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await login(form);
      toast.success("Welcome back! 🎉");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const set = (field) => (e) => {
    setForm(f => ({ ...f, [field]: e.target.value }));
    if (errors[field]) setErrors(er => ({ ...er, [field]: "" }));
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand">
          <h1>myntra<span>clone</span></h1>
          <p>Your favourite fashion destination</p>
        </div>
        <div className="auth-illustration">
          <div className="fashion-emoji">👗</div>
          <div className="fashion-emoji">🛍️</div>
          <div className="fashion-emoji">💄</div>
          <div className="fashion-emoji">👠</div>
        </div>
        <div className="auth-tagline">
          <h2>Get access to your Orders, Wishlist and Recommendations</h2>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-container">
          <h2 className="auth-title">Login</h2>
          <p className="auth-sub">Welcome back! Please login to continue.</p>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div className="input-wrap">
                <FiMail className="input-icon" size={16} />
                <input
                  type="email"
                  className={`form-input with-icon ${errors.email ? "error" : ""}`}
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={set("email")}
                  autoComplete="email"
                />
              </div>
              {errors.email && <p className="form-error">{errors.email}</p>}
            </div>

            <div className="form-group">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <label className="form-label">Password</label>
                <Link to="/forgot-password" className="forgot-link">Forgot Password?</Link>
              </div>
              <div className="input-wrap">
                <FiLock className="input-icon" size={16} />
                <input
                  type={showPass ? "text" : "password"}
                  className={`form-input with-icon with-right-icon ${errors.password ? "error" : ""}`}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={set("password")}
                  autoComplete="current-password"
                />
                <button type="button" className="eye-btn" onClick={() => setShowPass(!showPass)}>
                  {showPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
              {errors.password && <p className="form-error">{errors.password}</p>}
            </div>

            <button type="submit" className="btn btn-primary btn-full auth-btn" disabled={loading}>
              {loading ? <span className="btn-spinner" /> : "Login"}
            </button>
          </form>

          <div className="auth-divider"><span>OR</span></div>

          <div className="demo-credentials">
            <p className="demo-title">Demo Credentials</p>
            <div className="demo-cards">
              <button className="demo-card" onClick={() => setForm({ email: "admin@myntraclone.com", password: "Admin@123456" })}>
                <span className="demo-role">Admin</span>
                <span className="demo-info">admin@myntraclone.com</span>
              </button>
              <button className="demo-card" onClick={() => setForm({ email: "user@test.com", password: "User@123456" })}>
                <span className="demo-role">User</span>
                <span className="demo-info">user@test.com</span>
              </button>
            </div>
          </div>

          <p className="auth-switch">
            New to Myntra Clone?{" "}
            <Link to="/register" className="auth-link">Create Account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
