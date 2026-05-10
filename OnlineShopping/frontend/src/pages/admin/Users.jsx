import { useEffect, useState } from "react";
import { FiSearch, FiTrash2, FiShield, FiUser } from "react-icons/fi";
import { adminAPI } from "../../services/api";
import AdminLayout from "../../components/admin/AdminLayout";
import Loader from "../../components/common/Loader";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [total, setTotal] = useState(0);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = { limit: 50 };
      if (search) params.search = search;
      if (roleFilter) params.role = roleFilter;
      const { data } = await adminAPI.getUsers(params);
      setUsers(data.users);
      setTotal(data.total);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, [search, roleFilter]);

  const handleRoleToggle = async (userId, currentRole) => {
    if (userId === currentUser._id) { toast.error("Cannot change your own role"); return; }
    const newRole = currentRole === "admin" ? "user" : "admin";
    if (!window.confirm(`Change role to ${newRole}?`)) return;
    try {
      await adminAPI.updateUserRole(userId, { role: newRole });
      setUsers(u => u.map(usr => usr._id === userId ? { ...usr, role: newRole } : usr));
      toast.success(`Role updated to ${newRole}`);
    } catch { toast.error("Failed to update role"); }
  };

  const handleDelete = async (userId, name) => {
    if (userId === currentUser._id) { toast.error("Cannot delete your own account"); return; }
    if (!window.confirm(`Delete user "${name}"?`)) return;
    try {
      await adminAPI.deleteUser(userId);
      setUsers(u => u.filter(usr => usr._id !== userId));
      setTotal(t => t - 1);
      toast.success("User deleted");
    } catch { toast.error("Failed to delete user"); }
  };

  return (
    <AdminLayout title="Users">
      <div className="admin-table-wrap">
        <div className="admin-table-header">
          <span className="admin-table-title">All Users ({total})</span>
          <div className="admin-filters">
            <input
              className="admin-search"
              placeholder="Search by name or email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <select className="admin-select" value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
              <option value="">All Roles</option>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>

        {loading ? <Loader fullPage={false} /> : (
          <div style={{ overflowX: "auto" }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Verified</th>
                  <th>Joined</th>
                  <th>Last Login</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr><td colSpan={7} style={{ textAlign: "center", padding: 40, color: "var(--mid-gray)" }}>No users found</td></tr>
                ) : users.map(usr => (
                  <tr key={usr._id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ width: 36, height: 36, borderRadius: "50%", background: usr.role === "admin" ? "var(--gradient)" : "var(--bg-gray)", color: usr.role === "admin" ? "white" : "var(--dark-gray)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14, flexShrink: 0 }}>
                          {usr.name?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 13 }}>{usr.name} {usr._id === currentUser._id && <span style={{ fontSize: 10, color: "var(--pink)" }}>(You)</span>}</div>
                          <div style={{ fontSize: 11, color: "var(--mid-gray)" }}>{usr.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: 13, color: "var(--gray)" }}>{usr.phone || "—"}</td>
                    <td>
                      <span style={{ background: usr.role === "admin" ? "var(--pink-light)" : "var(--bg-gray)", color: usr.role === "admin" ? "var(--pink)" : "var(--dark-gray)", padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, textTransform: "uppercase" }}>
                        {usr.role === "admin" ? "🛡️ Admin" : "👤 User"}
                      </span>
                    </td>
                    <td>
                      <span style={{ color: usr.isVerified ? "var(--green)" : "var(--orange)", fontWeight: 600, fontSize: 12 }}>
                        {usr.isVerified ? "✓ Verified" : "⚠ Pending"}
                      </span>
                    </td>
                    <td style={{ fontSize: 12, color: "var(--mid-gray)" }}>
                      {new Date(usr.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                    <td style={{ fontSize: 12, color: "var(--mid-gray)" }}>
                      {usr.lastLogin ? new Date(usr.lastLogin).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "Never"}
                    </td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      <button
                        className={`action-btn ${usr.role === "admin" ? "view" : "edit"}`}
                        onClick={() => handleRoleToggle(usr._id, usr.role)}
                        disabled={usr._id === currentUser._id}
                        title={usr.role === "admin" ? "Demote to User" : "Promote to Admin"}
                      >
                        {usr.role === "admin" ? <><FiUser size={11} /> Demote</> : <><FiShield size={11} /> Promote</>}
                      </button>
                      <button
                        className="action-btn delete"
                        onClick={() => handleDelete(usr._id, usr.name)}
                        disabled={usr._id === currentUser._id}
                      >
                        <FiTrash2 size={11} /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
