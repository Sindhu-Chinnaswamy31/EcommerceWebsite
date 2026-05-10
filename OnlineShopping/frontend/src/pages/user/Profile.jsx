import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { authAPI } from "../../services/api";
import toast from "react-hot-toast";
import { FiUser, FiLock, FiMapPin, FiPlus, FiTrash2 } from "react-icons/fi";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [tab, setTab] = useState("profile");
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [currPass, setCurrPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [loading, setLoading] = useState(false);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authAPI.updateProfile({ name, phone });
      updateUser(data.user);
      toast.success("Profile updated!");
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed to update");
    } finally { setLoading(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.changePassword({ currentPassword: currPass, newPassword: newPass });
      toast.success("Password changed!");
      setCurrPass(""); setNewPass("");
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed to change password");
    } finally { setLoading(false); }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await authAPI.deleteAddress(id);
      updateUser({ addresses: user.addresses.filter(a => a._id !== id) });
      toast.success("Address deleted");
    } catch { toast.error("Failed"); }
  };

  return (
    <div style={{ padding: "24px 0 60px" }}>
      <div className="container">
        <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 24, alignItems: "start" }}>
          {/* Sidebar */}
          <div style={{ background: "white", border: "1px solid var(--bg-gray)", borderRadius: "var(--radius)", overflow: "hidden" }}>
            <div style={{ padding: "20px", background: "var(--gradient)", color: "white", textAlign: "center" }}>
              <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 10px", fontSize: 24, fontWeight: 700 }}>
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{user?.name}</div>
              <div style={{ fontSize: 12, opacity: 0.85 }}>{user?.email}</div>
            </div>
            {[
              { key: "profile", label: "My Profile", icon: FiUser },
              { key: "password", label: "Change Password", icon: FiLock },
              { key: "addresses", label: "My Addresses", icon: FiMapPin },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "14px 20px", fontSize: 13, fontWeight: 600, color: tab === key ? "var(--pink)" : "var(--dark-gray)", background: tab === key ? "var(--pink-light)" : "white", borderLeft: tab === key ? "3px solid var(--pink)" : "3px solid transparent", border: "none", borderTop: "1px solid var(--bg-gray)", cursor: "pointer", textAlign: "left" }}
              >
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div style={{ background: "white", border: "1px solid var(--bg-gray)", borderRadius: "var(--radius)", padding: "28px" }}>
            {tab === "profile" && (
              <>
                <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 24 }}>Personal Information</h2>
                <form onSubmit={handleProfileUpdate}>
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input className="form-input" value={name} onChange={e => setName(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input className="form-input" value={user?.email} disabled style={{ background: "var(--bg-gray)", cursor: "not-allowed" }} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input className="form-input" value={phone} onChange={e => setPhone(e.target.value)} placeholder="10-digit mobile number" />
                  </div>
                  <button className="btn btn-primary" disabled={loading}>{loading ? "Saving..." : "Save Changes"}</button>
                </form>
              </>
            )}

            {tab === "password" && (
              <>
                <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 24 }}>Change Password</h2>
                <form onSubmit={handlePasswordChange} style={{ maxWidth: 400 }}>
                  <div className="form-group">
                    <label className="form-label">Current Password</label>
                    <input type="password" className="form-input" value={currPass} onChange={e => setCurrPass(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">New Password</label>
                    <input type="password" className="form-input" value={newPass} onChange={e => setNewPass(e.target.value)} minLength={6} required />
                  </div>
                  <button className="btn btn-primary" disabled={loading}>{loading ? "Changing..." : "Change Password"}</button>
                </form>
              </>
            )}

            {tab === "addresses" && (
              <>
                <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 24 }}>Saved Addresses</h2>
                {user?.addresses?.length === 0 && (
                  <p style={{ color: "var(--gray)", marginBottom: 16 }}>No saved addresses</p>
                )}
                <div style={{ display: "grid", gap: 12 }}>
                  {user?.addresses?.map(addr => (
                    <div key={addr._id} style={{ border: "1px solid var(--bg-gray)", borderRadius: "var(--radius-sm)", padding: 16, position: "relative" }}>
                      <div style={{ display: "flex", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
                        <span className="badge badge-gray">{addr.type}</span>
                        {addr.isDefault && <span className="badge badge-pink">Default</span>}
                      </div>
                      <div style={{ fontWeight: 700 }}>{addr.name}</div>
                      <div style={{ fontSize: 13, color: "var(--gray)", lineHeight: 1.6 }}>
                        {addr.addressLine1}{addr.addressLine2 ? ", " + addr.addressLine2 : ""}<br />
                        {addr.city}, {addr.state} - {addr.pincode}<br />
                        📞 {addr.phone}
                      </div>
                      <button
                        onClick={() => handleDeleteAddress(addr._id)}
                        style={{ position: "absolute", top: 12, right: 12, color: "#e74c3c", background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 4, fontSize: 12 }}
                      >
                        <FiTrash2 size={14} /> Remove
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
