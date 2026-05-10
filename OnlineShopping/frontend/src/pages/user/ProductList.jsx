import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useParams, Link } from "react-router-dom";
import { FiFilter, FiX, FiChevronDown, FiChevronUp, FiGrid, FiList, FiSliders } from "react-icons/fi";
import { productAPI } from "../../services/api";
import ProductCard from "../../components/common/ProductCard";
import Loader from "../../components/common/Loader";
import "./ProductList.css";

const SORT_OPTIONS = [
  { value: "newest", label: "New Arrivals" },
  { value: "popularity", label: "Popularity" },
  { value: "price_low", label: "Price: Low to High" },
  { value: "price_high", label: "Price: High to Low" },
  { value: "rating", label: "Customer Rating" },
  { value: "discount", label: "Better Discount" },
];

const PRICE_RANGES = [
  { label: "Under ₹500", min: 0, max: 500 },
  { label: "₹500 - ₹1000", min: 500, max: 1000 },
  { label: "₹1000 - ₹2000", min: 1000, max: 2000 },
  { label: "₹2000 - ₹5000", min: 2000, max: 5000 },
  { label: "Above ₹5000", min: 5000, max: 999999 },
];

const OCCASIONS = ["Casual", "Formal", "Party", "Wedding", "Sports", "Ethnic", "Beach"];
const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "Free Size"];
const RATINGS = [4, 3, 2];

function FilterSection({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="filter-section">
      <button className="filter-section-header" onClick={() => setOpen(!open)}>
        <span>{title}</span>
        {open ? <FiChevronUp size={16} /> : <FiChevronDown size={16} />}
      </button>
      {open && <div className="filter-section-body">{children}</div>}
    </div>
  );
}

export default function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { category } = useParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [showFilter, setShowFilter] = useState(false);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  // Filter state
  const [filters, setFilters] = useState({
    sort: searchParams.get("sort") || "newest",
    category: category || searchParams.get("category") || "",
    brand: searchParams.get("brand") || "",
    priceMin: searchParams.get("minPrice") || "",
    priceMax: searchParams.get("maxPrice") || "",
    rating: searchParams.get("rating") || "",
    occasion: searchParams.get("occasion") || "",
    keyword: searchParams.get("keyword") || "",
    isFeatured: searchParams.get("isFeatured") || "",
    isTrending: searchParams.get("isTrending") || "",
    isNewArrival: searchParams.get("isNewArrival") || "",
  });

  const fetchProducts = useCallback(async (pg = 1) => {
    setLoading(true);
    try {
      const params = { page: pg, limit: 20 };
      if (filters.sort) params.sort = filters.sort;
      if (filters.category) params.category = filters.category;
      if (filters.brand) params.brand = filters.brand;
      if (filters.priceMin) params.minPrice = filters.priceMin;
      if (filters.priceMax) params.maxPrice = filters.priceMax;
      if (filters.rating) params.rating = filters.rating;
      if (filters.occasion) params.occasion = filters.occasion;
      if (filters.keyword) params.keyword = filters.keyword;
      if (filters.isFeatured) params.isFeatured = filters.isFeatured;
      if (filters.isTrending) params.isTrending = filters.isTrending;
      if (filters.isNewArrival) params.isNewArrival = filters.isNewArrival;

      const { data } = await productAPI.getAll(params);
      setProducts(pg === 1 ? data.products : prev => [...prev, ...data.products]);
      setTotal(data.total);
      setPages(data.pages);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    setPage(1);
    fetchProducts(1);
  }, [filters]);

  useEffect(() => {
    productAPI.getCategories().then(({ data }) => {
      setCategories(data.categories);
      setBrands(data.brands);
    });
  }, []);

  useEffect(() => {
    if (category) setFilters(f => ({ ...f, category }));
  }, [category]);

  const updateFilter = (key, value) => {
    setFilters(f => ({ ...f, [key]: value === f[key] ? "" : value }));
  };

  const clearFilters = () => {
    setFilters({ sort: "newest", category: "", brand: "", priceMin: "", priceMax: "", rating: "", occasion: "", keyword: "", isFeatured: "", isTrending: "", isNewArrival: "" });
  };

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchProducts(nextPage);
  };

  const activeFilterCount = [filters.category, filters.brand, filters.priceMin, filters.rating, filters.occasion].filter(Boolean).length;

  const pageTitle = filters.keyword
    ? `Results for "${filters.keyword}"`
    : filters.category || category || "All Women's Fashion";

  return (
    <div className="product-list-page">
      {/* Page Header */}
      <div className="pl-header">
        <div className="container">
          <h1 className="pl-title">{pageTitle}</h1>
          {total > 0 && <p className="pl-count">{total.toLocaleString("en-IN")} items</p>}
        </div>
      </div>

      <div className="container">
        <div className="pl-layout">
          {/* Sidebar Filters */}
          <aside className={`filter-sidebar ${showFilter ? "mobile-open" : ""}`}>
            <div className="filter-header">
              <h3>FILTERS</h3>
              <div style={{ display: "flex", gap: 8 }}>
                {activeFilterCount > 0 && (
                  <button className="clear-filters-btn" onClick={clearFilters}>
                    Clear All ({activeFilterCount})
                  </button>
                )}
                <button className="filter-close-btn" onClick={() => setShowFilter(false)}>
                  <FiX size={18} />
                </button>
              </div>
            </div>

            <FilterSection title="CATEGORIES">
              {categories.map(cat => (
                <label key={cat} className="filter-checkbox">
                  <input
                    type="checkbox"
                    checked={filters.category === cat}
                    onChange={() => updateFilter("category", cat)}
                  />
                  <span>{cat}</span>
                </label>
              ))}
            </FilterSection>

            <FilterSection title="PRICE RANGE">
              {PRICE_RANGES.map(range => (
                <label key={range.label} className="filter-checkbox">
                  <input
                    type="checkbox"
                    checked={filters.priceMin === String(range.min) && filters.priceMax === String(range.max)}
                    onChange={() => {
                      if (filters.priceMin === String(range.min)) {
                        setFilters(f => ({ ...f, priceMin: "", priceMax: "" }));
                      } else {
                        setFilters(f => ({ ...f, priceMin: String(range.min), priceMax: String(range.max) }));
                      }
                    }}
                  />
                  <span>{range.label}</span>
                </label>
              ))}
            </FilterSection>

            <FilterSection title="CUSTOMER RATINGS">
              {RATINGS.map(r => (
                <label key={r} className="filter-checkbox">
                  <input
                    type="checkbox"
                    checked={filters.rating === String(r)}
                    onChange={() => updateFilter("rating", String(r))}
                  />
                  <span>{"⭐".repeat(r)} {r}★ & above</span>
                </label>
              ))}
            </FilterSection>

            <FilterSection title="OCCASION">
              {OCCASIONS.map(occ => (
                <label key={occ} className="filter-checkbox">
                  <input
                    type="checkbox"
                    checked={filters.occasion === occ}
                    onChange={() => updateFilter("occasion", occ)}
                  />
                  <span>{occ}</span>
                </label>
              ))}
            </FilterSection>

            <FilterSection title="BRAND" defaultOpen={false}>
              <div className="brand-search">
                {brands.slice(0, 15).map(brand => (
                  <label key={brand} className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={filters.brand === brand}
                      onChange={() => updateFilter("brand", brand)}
                    />
                    <span>{brand}</span>
                  </label>
                ))}
              </div>
            </FilterSection>
          </aside>

          {/* Overlay */}
          {showFilter && <div className="filter-overlay" onClick={() => setShowFilter(false)} />}

          {/* Products Area */}
          <div className="products-area">
            {/* Sort & Filter Bar */}
            <div className="sort-bar">
              <button className="filter-toggle-btn" onClick={() => setShowFilter(true)}>
                <FiSliders size={16} />
                Filter {activeFilterCount > 0 && `(${activeFilterCount})`}
              </button>
              <div className="sort-options">
                {SORT_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    className={`sort-btn ${filters.sort === opt.value ? "active" : ""}`}
                    onClick={() => setFilters(f => ({ ...f, sort: opt.value }))}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Filters */}
            {activeFilterCount > 0 && (
              <div className="active-filters">
                {filters.category && (
                  <span className="active-filter-tag">
                    {filters.category} <button onClick={() => updateFilter("category", filters.category)}><FiX size={12} /></button>
                  </span>
                )}
                {filters.brand && (
                  <span className="active-filter-tag">
                    {filters.brand} <button onClick={() => updateFilter("brand", filters.brand)}><FiX size={12} /></button>
                  </span>
                )}
                {filters.occasion && (
                  <span className="active-filter-tag">
                    {filters.occasion} <button onClick={() => updateFilter("occasion", filters.occasion)}><FiX size={12} /></button>
                  </span>
                )}
                {filters.rating && (
                  <span className="active-filter-tag">
                    {filters.rating}★ & above <button onClick={() => updateFilter("rating", filters.rating)}><FiX size={12} /></button>
                  </span>
                )}
              </div>
            )}

            {/* Products Grid */}
            {loading && page === 1 ? (
              <Loader fullPage={false} />
            ) : products.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🔍</div>
                <h3>No products found</h3>
                <p>Try adjusting your filters or search terms</p>
                <button className="btn btn-primary" onClick={clearFilters}>Clear Filters</button>
              </div>
            ) : (
              <>
                <div className="products-grid fade-in">
                  {products.map(p => <ProductCard key={p._id} product={p} />)}
                </div>
                {page < pages && (
                  <div style={{ textAlign: "center", marginTop: 40 }}>
                    <button
                      className="btn btn-outline"
                      onClick={loadMore}
                      disabled={loading}
                    >
                      {loading ? "Loading..." : "Load More Products"}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
