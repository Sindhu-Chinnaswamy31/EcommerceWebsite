import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiUpload, FiX, FiPlus, FiMinus } from "react-icons/fi";
import { productAPI } from "../../services/api";
import AdminLayout from "../../components/admin/AdminLayout";
import toast from "react-hot-toast";

const CATEGORIES = ["Kurtas & Suits","Sarees","Lehengas","Tops & T-Shirts","Dresses","Jeans","Trousers & Capris","Skirts & Palazzos","Jackets & Coats","Sweaters & Sweatshirts","Nightwear & Loungewear","Sportswear","Western Wear","Ethnic Wear","Lingerie & Innerwear","Maternity","Plus Size"];
const ALL_SIZES = ["XS","S","M","L","XL","XXL","XXXL","Free Size","24","26","28","30","32","34","36","38","40"];
const OCCASIONS = ["Casual","Formal","Party","Wedding","Sports","Ethnic","Beach"];
const FITS = ["Regular","Slim","Loose","Oversize","Relaxed","Skinny"];

export default function AddProduct() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [loading, setLoading] = useState(false);
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [existingImages, setExistingImages] = useState([]);

  const [form, setForm] = useState({
    name: "", description: "", brand: "", category: "", subCategory: "",
    color: "", fabric: "", fit: "", price: "", discountPercent: "0",
    occasion: [], tags: "", washCare: "", returnPolicy: "30 days return policy",
    deliveryTime: "3-7 business days", seller: "Myntra Clone",
    isFeatured: false, isTrending: false, isNewArrival: false, isActive: true,
  });
  const [sizeStock, setSizeStock] = useState([{ size: "S", stock: 10 }, { size: "M", stock: 10 }, { size: "L", stock: 10 }]);

  useEffect(() => {
    if (isEdit) {
      productAPI.getOne(id).then(({ data }) => {
        const p = data.product;
        setForm({
          name: p.name, description: p.description, brand: p.brand,
          category: p.category, subCategory: p.subCategory || "", color: p.color,
          fabric: p.fabric || "", fit: p.fit || "", price: String(p.price),
          discountPercent: String(p.discountPercent || 0), occasion: p.occasion || [],
          tags: p.tags?.join(", ") || "", washCare: p.washCare?.join("\n") || "",
          returnPolicy: p.returnPolicy || "30 days return policy",
          deliveryTime: p.deliveryTime || "3-7 business days",
          seller: p.seller || "Myntra Clone",
          isFeatured: p.isFeatured, isTrending: p.isTrending,
          isNewArrival: p.isNewArrival, isActive: p.isActive,
        });
        setSizeStock(p.sizeStock || []);
        setExistingImages(p.images || []);
      }).catch(() => navigate("/admin/products"));
    }
  }, [id]);

  const handleImages = (e) => {
    const files = Array.from(e.target.files);
    const totalAllowed = 8 - existingImages.length;
    const newFiles = files.slice(0, totalAllowed - imageFiles.length);
    setImageFiles(prev => [...prev, ...newFiles]);
    newFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => setImagePreviews(prev => [...prev, ev.target.result]);
      reader.readAsDataURL(file);
    });
  };

  const removeNewImage = (i) => {
    setImageFiles(prev => prev.filter((_, idx) => idx !== i));
    setImagePreviews(prev => prev.filter((_, idx) => idx !== i));
  };

  const removeExistingImage = (i) => {
    setExistingImages(prev => prev.filter((_, idx) => idx !== i));
  };

  const addSize = () => {
    const unused = ALL_SIZES.find(s => !sizeStock.find(ss => ss.size === s));
    if (unused) setSizeStock(prev => [...prev, { size: unused, stock: 10 }]);
  };
  const removeSize = (i) => setSizeStock(prev => prev.filter((_, idx) => idx !== i));
  const updateSize = (i, field, val) => setSizeStock(prev => prev.map((s, idx) => idx === i ? { ...s, [field]: field === "stock" ? Number(val) : val } : s));

  const toggleOccasion = (occ) => {
    setForm(f => ({
      ...f,
      occasion: f.occasion.includes(occ) ? f.occasion.filter(o => o !== occ) : [...f.occasion, occ]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.brand || !form.category || !form.price || !form.color || !form.description) {
      toast.error("Please fill all required fields"); return;
    }
    if (!isEdit && imageFiles.length === 0) { toast.error("Please upload at least one image"); return; }
    if (sizeStock.length === 0) { toast.error("Please add at least one size"); return; }

    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (Array.isArray(v)) fd.append(k, JSON.stringify(v));
        else fd.append(k, v);
      });
      fd.append("sizeStock", JSON.stringify(sizeStock));
      fd.append("tags", JSON.stringify(form.tags.split(",").map(t => t.trim()).filter(Boolean)));
      fd.append("washCare", JSON.stringify(form.washCare.split("\n").map(w => w.trim()).filter(Boolean)));
      if (isEdit) fd.append("existingImages", JSON.stringify(existingImages));
      imageFiles.forEach(file => fd.append("images", file));

      if (isEdit) {
        await productAPI.update(id, fd);
        toast.success("Product updated successfully!");
      } else {
        await productAPI.create(fd);
        toast.success("Product added successfully!");
      }
      navigate("/admin/products");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save product");
    } finally { setLoading(false); }
  };

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  return (
    <AdminLayout title={isEdit ? "Edit Product" : "Add Product"}>
      <form onSubmit={handleSubmit}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 20, alignItems: "start" }}>

          {/* Left - Main Info */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

            {/* Basic Info */}
            <div style={{ background: "white", borderRadius: "var(--radius)", padding: 24, boxShadow: "var(--shadow-sm)" }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 20 }}>Basic Information</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div className="form-group" style={{ gridColumn: "1/-1" }}>
                  <label className="form-label">Product Name *</label>
                  <input className="form-input" value={form.name} onChange={set("name")} placeholder="e.g. Floral Printed Kurta Set" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Brand *</label>
                  <input className="form-input" value={form.brand} onChange={set("brand")} placeholder="e.g. Libas, W, Biba" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Color *</label>
                  <input className="form-input" value={form.color} onChange={set("color")} placeholder="e.g. Midnight Blue" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select className="form-input form-select" value={form.category} onChange={set("category")} required>
                    <option value="">Select Category</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Fabric</label>
                  <input className="form-input" value={form.fabric} onChange={set("fabric")} placeholder="e.g. Cotton, Chiffon, Silk" />
                </div>
                <div className="form-group">
                  <label className="form-label">Fit</label>
                  <select className="form-input form-select" value={form.fit} onChange={set("fit")}>
                    <option value="">Select Fit</option>
                    {FITS.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Seller</label>
                  <input className="form-input" value={form.seller} onChange={set("seller")} />
                </div>
                <div className="form-group" style={{ gridColumn: "1/-1" }}>
                  <label className="form-label">Description *</label>
                  <textarea className="form-input" rows={4} value={form.description} onChange={set("description")} placeholder="Detailed product description..." required style={{ resize: "vertical" }} />
                </div>
              </div>
            </div>

            {/* Pricing */}
            <div style={{ background: "white", borderRadius: "var(--radius)", padding: 24, boxShadow: "var(--shadow-sm)" }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 20 }}>Pricing</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">MRP (₹) *</label>
                  <input type="number" className="form-input" value={form.price} onChange={set("price")} placeholder="0" min="0" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Discount (%)</label>
                  <input type="number" className="form-input" value={form.discountPercent} onChange={set("discountPercent")} placeholder="0" min="0" max="90" />
                </div>
                <div className="form-group">
                  <label className="form-label">Final Price</label>
                  <div className="form-input" style={{ background: "var(--bg-light)", color: "var(--green)", fontWeight: 700, display: "flex", alignItems: "center" }}>
                    ₹{form.price && form.discountPercent ? Math.round(Number(form.price) - (Number(form.price) * Number(form.discountPercent)) / 100).toLocaleString("en-IN") : (Number(form.price) || 0).toLocaleString("en-IN")}
                  </div>
                </div>
              </div>
            </div>

            {/* Size & Stock */}
            <div style={{ background: "white", borderRadius: "var(--radius)", padding: 24, boxShadow: "var(--shadow-sm)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700 }}>Sizes & Stock</h3>
                <button type="button" className="btn btn-outline btn-sm" onClick={addSize}><FiPlus size={14} /> Add Size</button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {sizeStock.map((s, i) => (
                  <div key={i} style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <select
                      className="form-input form-select"
                      style={{ width: 130 }}
                      value={s.size}
                      onChange={e => updateSize(i, "size", e.target.value)}
                    >
                      {ALL_SIZES.map(sz => <option key={sz} value={sz}>{sz}</option>)}
                    </select>
                    <input
                      type="number"
                      className="form-input"
                      style={{ flex: 1 }}
                      value={s.stock}
                      onChange={e => updateSize(i, "stock", e.target.value)}
                      placeholder="Stock quantity"
                      min="0"
                    />
                    <button type="button" onClick={() => removeSize(i)} style={{ color: "#e74c3c", background: "none", border: "none", cursor: "pointer", padding: 6 }}>
                      <FiX size={16} />
                    </button>
                  </div>
                ))}
                {sizeStock.length === 0 && <p style={{ color: "var(--mid-gray)", fontSize: 13 }}>No sizes added. Click "Add Size".</p>}
              </div>
            </div>

            {/* Occasion */}
            <div style={{ background: "white", borderRadius: "var(--radius)", padding: 24, boxShadow: "var(--shadow-sm)" }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Occasion</h3>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {OCCASIONS.map(occ => (
                  <button
                    key={occ}
                    type="button"
                    className={`chip ${form.occasion.includes(occ) ? "active" : ""}`}
                    onClick={() => toggleOccasion(occ)}
                  >{occ}</button>
                ))}
              </div>
            </div>

            {/* Additional */}
            <div style={{ background: "white", borderRadius: "var(--radius)", padding: 24, boxShadow: "var(--shadow-sm)" }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 20 }}>Additional Details</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">Tags (comma separated)</label>
                  <input className="form-input" value={form.tags} onChange={set("tags")} placeholder="floral, summer, casual" />
                </div>
                <div className="form-group">
                  <label className="form-label">Return Policy</label>
                  <input className="form-input" value={form.returnPolicy} onChange={set("returnPolicy")} />
                </div>
                <div className="form-group">
                  <label className="form-label">Delivery Time</label>
                  <input className="form-input" value={form.deliveryTime} onChange={set("deliveryTime")} />
                </div>
                <div className="form-group" style={{ gridColumn: "1/-1" }}>
                  <label className="form-label">Wash Care (one per line)</label>
                  <textarea className="form-input" rows={3} value={form.washCare} onChange={set("washCare")} placeholder="Machine wash cold&#10;Do not bleach&#10;Iron on low heat" style={{ resize: "vertical" }} />
                </div>
              </div>
            </div>
          </div>

          {/* Right - Images & Toggles */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

            {/* Images */}
            <div style={{ background: "white", borderRadius: "var(--radius)", padding: 24, boxShadow: "var(--shadow-sm)" }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Product Images</h3>
              <p style={{ fontSize: 12, color: "var(--mid-gray)", marginBottom: 16 }}>Upload up to 8 images (JPG, PNG, WebP). First image is the cover.</p>

              {/* Existing images */}
              {existingImages.length > 0 && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 12 }}>
                  {existingImages.map((img, i) => (
                    <div key={i} style={{ position: "relative", aspectRatio: "3/4", borderRadius: "var(--radius-sm)", overflow: "hidden" }}>
                      <img src={img.url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      <button
                        type="button"
                        onClick={() => removeExistingImage(i)}
                        style={{ position: "absolute", top: 4, right: 4, width: 20, height: 20, borderRadius: "50%", background: "rgba(0,0,0,0.6)", color: "white", border: "none", cursor: "pointer", fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center" }}
                      >×</button>
                      {i === 0 && <span style={{ position: "absolute", bottom: 4, left: 4, background: "var(--pink)", color: "white", fontSize: 9, padding: "2px 6px", borderRadius: 3, fontWeight: 700 }}>COVER</span>}
                    </div>
                  ))}
                </div>
              )}

              {/* New image previews */}
              {imagePreviews.length > 0 && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 12 }}>
                  {imagePreviews.map((src, i) => (
                    <div key={i} style={{ position: "relative", aspectRatio: "3/4", borderRadius: "var(--radius-sm)", overflow: "hidden" }}>
                      <img src={src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      <button
                        type="button"
                        onClick={() => removeNewImage(i)}
                        style={{ position: "absolute", top: 4, right: 4, width: 20, height: 20, borderRadius: "50%", background: "rgba(0,0,0,0.6)", color: "white", border: "none", cursor: "pointer", fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center" }}
                      >×</button>
                    </div>
                  ))}
                </div>
              )}

              {existingImages.length + imageFiles.length < 8 && (
                <label style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, padding: "24px 16px", border: "2px dashed var(--light-gray)", borderRadius: "var(--radius-sm)", cursor: "pointer", transition: "var(--transition)" }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = "var(--pink)"}
                  onMouseLeave={e => e.currentTarget.style.borderColor = "var(--light-gray)"}
                >
                  <FiUpload size={24} color="var(--mid-gray)" />
                  <span style={{ fontSize: 13, color: "var(--mid-gray)", textAlign: "center" }}>Click to upload images<br /><small>Max 5MB each</small></span>
                  <input type="file" accept="image/*" multiple onChange={handleImages} style={{ display: "none" }} />
                </label>
              )}
            </div>

            {/* Product Flags */}
            <div style={{ background: "white", borderRadius: "var(--radius)", padding: 24, boxShadow: "var(--shadow-sm)" }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Product Flags</h3>
              {[
                { key: "isActive", label: "Active", desc: "Visible to customers" },
                { key: "isFeatured", label: "Featured", desc: "Show on homepage featured" },
                { key: "isTrending", label: "Trending", desc: "Show in trending section" },
                { key: "isNewArrival", label: "New Arrival", desc: "Show in new arrivals" },
              ].map(({ key, label, desc }) => (
                <label key={key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--bg-gray)", cursor: "pointer" }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{label}</div>
                    <div style={{ fontSize: 11, color: "var(--mid-gray)" }}>{desc}</div>
                  </div>
                  <div style={{ position: "relative", width: 40, height: 22 }}>
                    <input type="checkbox" checked={form[key]} onChange={set(key)} style={{ display: "none" }} />
                    <div
                      style={{ width: 40, height: 22, borderRadius: 11, background: form[key] ? "var(--pink)" : "var(--light-gray)", transition: "background 0.2s", cursor: "pointer" }}
                      onClick={() => setForm(f => ({ ...f, [key]: !f[key] }))}
                    >
                      <div style={{ width: 18, height: 18, borderRadius: "50%", background: "white", position: "absolute", top: 2, left: form[key] ? 20 : 2, transition: "left 0.2s", boxShadow: "0 1px 4px rgba(0,0,0,0.2)" }} />
                    </div>
                  </div>
                </label>
              ))}
            </div>

            {/* Submit */}
            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
              {loading ? "Saving..." : isEdit ? "Update Product" : "Add Product"}
            </button>
            <button type="button" className="btn btn-ghost btn-full" onClick={() => navigate("/admin/products")}>
              Cancel
            </button>
          </div>
        </div>
      </form>
    </AdminLayout>
  );
}
