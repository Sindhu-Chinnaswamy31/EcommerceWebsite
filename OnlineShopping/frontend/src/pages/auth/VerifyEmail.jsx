import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { authAPI } from "../../services/api";

export default function VerifyEmail() {
  const { token } = useParams();
  const [status, setStatus] = useState("loading"); // loading | success | error

  useEffect(() => {
    authAPI.verifyEmail(token)
      .then(() => setStatus("success"))
      .catch(() => setStatus("error"));
  }, [token]);

  return (
    <div style={{ minHeight: "calc(100vh - var(--nav-height))", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ textAlign: "center", maxWidth: 400 }}>
        {status === "loading" && (
          <>
            <div style={{ width: 48, height: 48, border: "3px solid var(--bg-gray)", borderTop: "3px solid var(--pink)", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 20px" }} />
            <p style={{ color: "var(--gray)" }}>Verifying your email...</p>
          </>
        )}
        {status === "success" && (
          <>
            <div style={{ fontSize: 72, marginBottom: 20 }}>✅</div>
            <h2 style={{ fontSize: "1.8rem", fontWeight: 700, marginBottom: 10 }}>Email Verified!</h2>
            <p style={{ color: "var(--gray)", marginBottom: 28 }}>Your email has been verified successfully. You can now login to your account.</p>
            <Link to="/login" className="btn btn-primary">Login Now</Link>
          </>
        )}
        {status === "error" && (
          <>
            <div style={{ fontSize: 72, marginBottom: 20 }}>❌</div>
            <h2 style={{ fontSize: "1.8rem", fontWeight: 700, marginBottom: 10 }}>Verification Failed</h2>
            <p style={{ color: "var(--gray)", marginBottom: 28 }}>The verification link is invalid or has expired. Please request a new one.</p>
            <Link to="/login" className="btn btn-outline">Go to Login</Link>
          </>
        )}
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    </div>
  );
}
