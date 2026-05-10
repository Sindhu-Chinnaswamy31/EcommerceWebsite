// Footer.jsx
import { Link } from "react-router-dom";
import { FiInstagram, FiFacebook, FiTwitter, FiYoutube } from "react-icons/fi";

export default function Footer() {
  return (
    <footer style={{ background: "#1d1d1d", color: "#fff", paddingTop: 48, marginTop: 60 }}>
      <div className="container">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 32, paddingBottom: 40, borderBottom: "1px solid #333" }}>
          <div>
            <h3 style={{ fontFamily: "var(--font-display)", fontSize: 24, color: "#FF3F6C", fontStyle: "italic", marginBottom: 12 }}>myntra<span style={{ fontSize: 12, color: "#888", fontStyle: "normal", marginLeft: 4 }}>clone</span></h3>
            <p style={{ color: "#888", fontSize: 13, lineHeight: 1.8 }}>Your one-stop destination for women's fashion. Shop the latest trends at the best prices.</p>
            <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
              {[FiInstagram, FiFacebook, FiTwitter, FiYoutube].map((Icon, i) => (
                <a key={i} href="#" style={{ width: 36, height: 36, borderRadius: "50%", background: "#333", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", transition: "background 0.2s" }}
                  onMouseEnter={e => e.target.style.background = "#FF3F6C"}
                  onMouseLeave={e => e.target.style.background = "#333"}>
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, color: "#888", marginBottom: 16 }}>Shop</h4>
            {["Kurtas & Suits", "Sarees", "Dresses", "Tops & T-Shirts", "Jeans", "Western Wear", "Ethnic Wear"].map(cat => (
              <Link key={cat} to={`/category/${encodeURIComponent(cat)}`} style={{ display: "block", color: "#aaa", fontSize: 13, marginBottom: 10, transition: "color 0.2s" }}
                onMouseEnter={e => e.target.style.color = "#FF3F6C"}
                onMouseLeave={e => e.target.style.color = "#aaa"}>{cat}</Link>
            ))}
          </div>
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, color: "#888", marginBottom: 16 }}>Customer Service</h4>
            {["My Orders", "Returns & Exchanges", "Track Your Order", "Size Guide", "Gift Cards", "Contact Us"].map(item => (
              <a key={item} href="#" style={{ display: "block", color: "#aaa", fontSize: 13, marginBottom: 10 }}>{item}</a>
            ))}
          </div>
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, color: "#888", marginBottom: 16 }}>We Accept</h4>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
              {["💳 Visa", "💳 Mastercard", "📱 UPI", "🏦 Net Banking", "💰 COD"].map(p => (
                <span key={p} style={{ background: "#333", padding: "4px 10px", borderRadius: 4, fontSize: 11, color: "#ccc" }}>{p}</span>
              ))}
            </div>
            <h4 style={{ fontSize: 13, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, color: "#888", marginBottom: 12 }}>Our Promise</h4>
            {["🚚 Free Delivery on orders ₹499+", "↩️ 30-Day Easy Returns", "🔒 100% Secure Payments", "✅ Authentic Products"].map(p => (
              <p key={p} style={{ color: "#aaa", fontSize: 12, marginBottom: 8 }}>{p}</p>
            ))}
          </div>
        </div>
        <div style={{ padding: "20px 0", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <p style={{ color: "#666", fontSize: 12 }}>© 2024 Myntra Clone. Portfolio Project. All rights reserved.</p>
          <div style={{ display: "flex", gap: 16 }}>
            {["Privacy Policy", "Terms of Use", "Accessibility"].map(l => (
              <a key={l} href="#" style={{ color: "#666", fontSize: 12 }}>{l}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
