// ResetPassword.jsx
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FiLock, FiEye, FiEyeOff } from "react-icons/fi";
import { authAPI } from "../../services/api";
import toast from "react-hot-toast";
import "./Auth.css";

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    if (password !== confirm) { toast.error("Passwords do not match"); return; }
    setLoading(true);
    try {
      await authAPI.resetPassword(token, { password });
      toast.success("Password reset successfully!");
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Reset failed. Link may be expired.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "calc(100vh - var(--nav-height))", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 24px", background: "var(--bg-light)" }}>
      <div style={{ background: "white", padding: "40px", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-lg)", maxWidth: 420, width: "100%" }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🔑</div>
        <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: 6 }}>Reset Password</h2>
        <p style={{ color: "var(--gray)", fontSize: 14, marginBottom: 28 }}>Enter your new password below.</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <div className="input-wrap">
              <FiLock className="input-icon" size={16} />
              <input type={showPass ? "text" : "password"} className="form-input with-icon with-right-icon" placeholder="Min. 6 characters" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
              <button type="button" className="eye-btn" onClick={() => setShowPass(!showPass)}>{showPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}</button>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Confirm New Password</label>
            <div className="input-wrap">
              <FiLock className="input-icon" size={16} />
              <input type="password" className="form-input with-icon" placeholder="Re-enter password" value={confirm} onChange={e => setConfirm(e.target.value)} required />
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-full auth-btn" disabled={loading}>
            {loading ? <span className="btn-spinner" /> : "Reset Password"}
          </button>
        </form>
      </div>
    </div>
  );
}
