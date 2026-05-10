import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff, FiMail, FiLock, FiUser, FiPhone } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";
import "./Auth.css";

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [agreed, setAgreed] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Enter a valid email";
    if (form.phone && !/^[6-9]\d{9}$/.test(form.phone)) e.phone = "Enter a valid 10-digit number";
    if (!form.password) e.password = "Password is required";
    else if (form.password.length < 6) e.password = "Password must be at least 6 characters";
    if (form.password !== form.confirmPassword) e.confirmPassword = "Passwords do not match";
    if (!agreed) e.agreed = "Please accept terms & conditions";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await register({ name: form.name, email: form.email, phone: form.phone, password: form.password });
      toast.success("Account created! Welcome to Myntra Clone 🎉");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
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
          <p>Women's Fashion Destination</p>
        </div>
        <div className="auth-illustration">
          <div className="fashion-emoji">✨</div>
          <div className="fashion-emoji">🌸</div>
          <div className="fashion-emoji">💎</div>
          <div className="fashion-emoji">🎀</div>
        </div>
        <div className="auth-tagline">
          <h2>Join millions of women who shop their style on Myntra Clone</h2>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-container">
          <h2 className="auth-title">Create Account</h2>
          <p className="auth-sub">Join us today. It's free!</p>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div className="input-wrap">
                <FiUser className="input-icon" size={16} />
                <input
                  type="text"
                  className={`form-input with-icon ${errors.name ? "error" : ""}`}
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={set("name")}
                />
              </div>
              {errors.name && <p className="form-error">{errors.name}</p>}
            </div>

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
                />
              </div>
              {errors.email && <p className="form-error">{errors.email}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Mobile Number <span style={{ color: "var(--mid-gray)", fontWeight: 400 }}>(Optional)</span></label>
              <div className="input-wrap">
                <FiPhone className="input-icon" size={16} />
                <input
                  type="tel"
                  className={`form-input with-icon ${errors.phone ? "error" : ""}`}
                  placeholder="10-digit mobile number"
                  value={form.phone}
                  onChange={set("phone")}
                  maxLength={10}
                />
              </div>
              {errors.phone && <p className="form-error">{errors.phone}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-wrap">
                <FiLock className="input-icon" size={16} />
                <input
                  type={showPass ? "text" : "password"}
                  className={`form-input with-icon with-right-icon ${errors.password ? "error" : ""}`}
                  placeholder="Min. 6 characters"
                  value={form.password}
                  onChange={set("password")}
                />
                <button type="button" className="eye-btn" onClick={() => setShowPass(!showPass)}>
                  {showPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
              {errors.password && <p className="form-error">{errors.password}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <div className="input-wrap">
                <FiLock className="input-icon" size={16} />
                <input
                  type="password"
                  className={`form-input with-icon ${errors.confirmPassword ? "error" : ""}`}
                  placeholder="Re-enter your password"
                  value={form.confirmPassword}
                  onChange={set("confirmPassword")}
                />
              </div>
              {errors.confirmPassword && <p className="form-error">{errors.confirmPassword}</p>}
            </div>

            <label className="auth-checkbox">
              <input type="checkbox" checked={agreed} onChange={e => { setAgreed(e.target.checked); if (errors.agreed) setErrors(er => ({ ...er, agreed: "" })); }} />
              <span>I agree to the <a href="#" onClick={e => e.preventDefault()}>Terms & Conditions</a> and <a href="#" onClick={e => e.preventDefault()}>Privacy Policy</a></span>
            </label>
            {errors.agreed && <p className="form-error" style={{ marginTop: -8 }}>{errors.agreed}</p>}

            <button type="submit" className="btn btn-primary btn-full auth-btn" disabled={loading}>
              {loading ? <span className="btn-spinner" /> : "Create Account"}
            </button>
          </form>

          <p className="auth-switch" style={{ marginTop: 20 }}>
            Already have an account?{" "}
            <Link to="/login" className="auth-link">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
