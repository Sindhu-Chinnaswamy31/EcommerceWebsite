// ForgotPassword.jsx
import { useState } from "react";
import { Link } from "react-router-dom";
import { FiMail, FiArrowLeft } from "react-icons/fi";
import { authAPI } from "../../services/api";
import toast from "react-hot-toast";
import "./Auth.css";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) { toast.error("Please enter your email"); return; }
    setLoading(true);
    try {
      await authAPI.forgotPassword({ email });
      setSent(true);
      toast.success("Reset link sent to your email!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send reset link");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "calc(100vh - var(--nav-height))", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 24px", background: "var(--bg-light)" }}>
      <div style={{ background: "white", padding: "40px", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-lg)", maxWidth: 420, width: "100%" }}>
        <Link to="/login" style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--gray)", fontSize: 13, marginBottom: 24 }}>
          <FiArrowLeft size={14} /> Back to Login
        </Link>

        {sent ? (
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 60, marginBottom: 16 }}>📧</div>
            <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: 8 }}>Check your email</h2>
            <p style={{ color: "var(--gray)", fontSize: 14, lineHeight: 1.7 }}>
              We've sent a password reset link to <strong>{email}</strong>.
              The link will expire in 15 minutes.
            </p>
            <button className="btn btn-outline btn-full" style={{ marginTop: 24 }} onClick={() => setSent(false)}>
              Resend Email
            </button>
          </div>
        ) : (
          <>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔐</div>
            <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: 6 }}>Forgot Password?</h2>
            <p style={{ color: "var(--gray)", fontSize: 14, marginBottom: 28 }}>No worries! Enter your email and we'll send you a reset link.</p>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div className="input-wrap">
                  <FiMail className="input-icon" size={16} />
                  <input
                    type="email"
                    className="form-input with-icon"
                    placeholder="Enter your email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-full auth-btn" disabled={loading}>
                {loading ? <span className="btn-spinner" /> : "Send Reset Link"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
