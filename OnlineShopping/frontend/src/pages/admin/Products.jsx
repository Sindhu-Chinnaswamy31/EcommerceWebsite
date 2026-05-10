import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiToggleLeft, FiToggleRight } from "react-icons/fi";
import { productAPI } from "../../services/api";
import AdminLayout from "../../components/admin/AdminLayout";
import Loader from "../../components/common/Loader";
import toast from "react-hot-toast";

export default function AdminProducts() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  const fetchProducts = async (pg = 1) => {
    setLoading(true);
    try {
      const params = { page: pg, limit: 20 };
      if (search) params.keyword = search;
      if (category) params.category = category;
      const { data } = await productAPI.getAll(params);
      setProducts(data.products);
      setTotal(data.total);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProducts(1); }, [search, category]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await productAPI.delete(id);
      toast.success("Product deleted");
      setProducts(p => p.filter(prod => prod._id !== id));
      setTotal(t => t - 1);
    } catch (e) { toast.error(e.response?.data?.message || "Delete failed"); }
  };

  const CATEGORIES = ["Kurtas & Suits","Sarees","Lehengas","Tops & T-Shirts","Dresses","Jeans","Trousers & Capris","Skirts & Palazzos","Jackets & Coats","Western Wear","Ethnic Wear"];

  return (
    <AdminLayout title="Products">
      <div className="admin-table-wrap">
        <div className="admin-table-header">
          <span className="admin-table-title">All Products ({total})</span>
          <div className="admin-filters">
            <div style={{ position: "relative" }}>
              <FiSearch style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--mid-gray)" }} size={14} />
              <input
                className="admin-search"
                style={{ paddingLeft: 32 }}
                placeholder="Search products..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <select className="admin-select" value={category} onChange={e => setCategory(e.target.value)}>
              <option value="">All Categories</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <Link to="/admin/products/add" className="btn btn-primary btn-sm">
              <FiPlus size={14} /> Add Product
            </Link>
          </div>
        </div>

        {loading ? <Loader fullPage={false} /> : (
          <>
            <div style={{ overflowX: "auto" }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Discount</th>
                    <th>Stock</th>
                    <th>Sales</th>
                    <th>Rating</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.length === 0 ? (
                    <tr><td colSpan={9} style={{ textAlign: "center", padding: 40, color: "var(--mid-gray)" }}>No products found</td></tr>
                  ) : products.map(p => (
                    <tr key={p._id}>
                      <td>
                        <img
                          src={p.images?.[0]?.url || "https://via.placeholder.com/44x54"}
                          alt={p.name}
                          className="product-thumb"
                        />
                      </td>
                      <td>
                        <div style={{ fontWeight: 700, maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</div>
                        <div style={{ fontSize: 11, color: "var(--mid-gray)" }}>{p.brand}</div>
                      </td>
                      <td>
                        <span className="badge badge-gray" style={{ fontSize: 10 }}>{p.category}</span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700 }}>₹{p.discountedPrice?.toLocaleString("en-IN")}</div>
                        {p.discountPercent > 0 && (
                          <div style={{ fontSize: 11, color: "var(--mid-gray)", textDecoration: "line-through" }}>₹{p.price?.toLocaleString("en-IN")}</div>
                        )}
                      </td>
                      <td>
                        {p.discountPercent > 0
                          ? <span style={{ color: "var(--green)", fontWeight: 700 }}>{p.discountPercent}%</span>
                          : <span style={{ color: "var(--mid-gray)" }}>—</span>}
                      </td>
                      <td>
                        <span style={{ color: p.totalStock === 0 ? "#e74c3c" : p.totalStock < 10 ? "var(--orange)" : "var(--green)", fontWeight: 600 }}>
                          {p.totalStock === 0 ? "Out of Stock" : p.totalStock}
                        </span>
                      </td>
                      <td>{p.soldCount || 0}</td>
                      <td>
                        {p.rating > 0
                          ? <span>⭐ {p.rating.toFixed(1)} ({p.numReviews})</span>
                          : <span style={{ color: "var(--mid-gray)" }}>No reviews</span>}
                      </td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        <button className="action-btn edit" onClick={() => navigate(`/admin/products/edit/${p._id}`)}>
                          <FiEdit2 size={12} /> Edit
                        </button>
                        <button className="action-btn delete" onClick={() => handleDelete(p._id, p.name)}>
                          <FiTrash2 size={12} /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {total > 20 && (
              <div style={{ display: "flex", justifyContent: "center", gap: 8, padding: 16 }}>
                {Array.from({ length: Math.ceil(total / 20) }, (_, i) => (
                  <button
                    key={i}
                    onClick={() => { setPage(i + 1); fetchProducts(i + 1); }}
                    style={{ width: 32, height: 32, borderRadius: "50%", border: "1.5px solid", borderColor: page === i + 1 ? "var(--pink)" : "var(--light-gray)", background: page === i + 1 ? "var(--pink)" : "white", color: page === i + 1 ? "white" : "var(--dark-gray)", fontWeight: 700, fontSize: 13, cursor: "pointer" }}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </AdminLayout>
  );
}
