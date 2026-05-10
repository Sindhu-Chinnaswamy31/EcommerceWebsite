import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiArrowRight, FiTruck, FiRefreshCw, FiShield, FiStar } from "react-icons/fi";
import { productAPI } from "../../services/api";
import ProductCard from "../../components/common/ProductCard";
import Loader from "../../components/common/Loader";
import "./Home.css";

const HERO_SLIDES = [
  {
    title: "New Season",
    subtitle: "Summer Collection 2024",
    desc: "Fresh arrivals in ethnic and western wear",
    cta: "Shop Now",
    link: "/products?isNewArrival=true",
    bg: "linear-gradient(135deg, #FF3F6C 0%, #FF6B35 100%)",
    emoji: "🌸",
    tag: "NEW ARRIVALS",
  },
  {
    title: "Up to 80% OFF",
    subtitle: "End of Season Sale",
    desc: "Grab the biggest deals on top brands",
    cta: "Explore Sale",
    link: "/products?sort=discount",
    bg: "linear-gradient(135deg, #1d1d1d 0%, #424553 100%)",
    emoji: "🛍️",
    tag: "SALE",
  },
  {
    title: "Ethnic Elegance",
    subtitle: "Wedding & Festival Wear",
    desc: "Sarees, lehengas & kurtas for every occasion",
    cta: "Shop Ethnic",
    link: "/category/Sarees",
    bg: "linear-gradient(135deg, #8e44ad 0%, #e74c3c 100%)",
    emoji: "💃",
    tag: "TRENDING",
  },
];

const CATEGORIES = [
  { name: "Kurtas & Suits", emoji: "👗", link: "/category/Kurtas & Suits", color: "#fff0f3" },
  { name: "Sarees", emoji: "🥻", link: "/category/Sarees", color: "#f0f7ff" },
  { name: "Dresses", emoji: "👘", link: "/category/Dresses", color: "#f0fff4" },
  { name: "Tops & T-Shirts", emoji: "👚", link: "/category/Tops & T-Shirts", color: "#fffbf0" },
  { name: "Jeans", emoji: "👖", link: "/category/Jeans", color: "#f5f0ff" },
  { name: "Lehengas", emoji: "✨", link: "/category/Lehengas", color: "#fff0fb" },
  { name: "Western Wear", emoji: "🌟", link: "/category/Western Wear", color: "#f0fbff" },
  { name: "Ethnic Wear", emoji: "🌺", link: "/category/Ethnic Wear", color: "#fff5f0" },
];

const PROMISES = [
  { icon: FiTruck, title: "Free Delivery", desc: "On orders above ₹499" },
  { icon: FiRefreshCw, title: "Easy Returns", desc: "30-day return policy" },
  { icon: FiShield, title: "Secure Payment", desc: "100% safe & secure" },
  { icon: FiStar, title: "Top Brands", desc: "Authentic products only" },
];

export default function Home() {
  const navigate = useNavigate();
  const [activeSlide, setActiveSlide] = useState(0);
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => setActiveSlide(s => (s + 1) % HERO_SLIDES.length), 4000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const [featRes, trendRes, newRes] = await Promise.all([
          productAPI.getAll({ isFeatured: true, limit: 8 }),
          productAPI.getAll({ isTrending: true, limit: 8 }),
          productAPI.getAll({ isNewArrival: true, limit: 8 }),
        ]);
        setFeatured(featRes.data.products);
        setTrending(trendRes.data.products);
        setNewArrivals(newRes.data.products);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const slide = HERO_SLIDES[activeSlide];

  return (
    <div className="home">
      {/* Hero Banner */}
      <section className="hero" style={{ background: slide.bg }}>
        <div className="hero-content">
          <div className="hero-tag">{slide.tag}</div>
          <div className="hero-emoji">{slide.emoji}</div>
          <h1 className="hero-title">{slide.title}</h1>
          <h2 className="hero-subtitle">{slide.subtitle}</h2>
          <p className="hero-desc">{slide.desc}</p>
          <Link to={slide.link} className="hero-btn">
            {slide.cta} <FiArrowRight />
          </Link>
        </div>
        <div className="hero-dots">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              className={`dot ${i === activeSlide ? "active" : ""}`}
              onClick={() => setActiveSlide(i)}
            />
          ))}
        </div>
      </section>

      {/* Promises Strip */}
      <section className="promises-strip">
        {PROMISES.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="promise-item">
            <Icon size={22} color="var(--pink)" />
            <div>
              <div className="promise-title">{title}</div>
              <div className="promise-desc">{desc}</div>
            </div>
          </div>
        ))}
      </section>

      {/* Categories */}
      <section className="section container">
        <div className="section-header">
          <h2 className="section-title">Shop by Category</h2>
          <Link to="/products" className="section-link">View All <FiArrowRight /></Link>
        </div>
        <div className="categories-grid">
          {CATEGORIES.map(cat => (
            <Link key={cat.name} to={cat.link} className="category-card" style={{ background: cat.color }}>
              <div className="cat-emoji">{cat.emoji}</div>
              <div className="cat-name">{cat.name}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Trending Banner */}
      <section className="promo-banner">
        <div className="promo-left" style={{ background: "linear-gradient(135deg, #FF3F6C, #FF6B35)" }}>
          <div className="promo-tag">SALE</div>
          <h3>Upto 70% OFF</h3>
          <p>On top women's brands</p>
          <Link to="/products?sort=discount" className="promo-btn">Shop Now</Link>
        </div>
        <div className="promo-right" style={{ background: "linear-gradient(135deg, #1d1d1d, #424553)" }}>
          <div className="promo-tag">NEW</div>
          <h3>New Arrivals</h3>
          <p>Freshest styles just dropped</p>
          <Link to="/products?isNewArrival=true" className="promo-btn">Explore</Link>
        </div>
      </section>

      {/* Featured Products */}
      {loading ? (
        <div className="section container"><Loader fullPage={false} /></div>
      ) : (
        <>
          {featured.length > 0 && (
            <section className="section container">
              <div className="section-header">
                <h2 className="section-title">⭐ Featured Picks</h2>
                <Link to="/products?isFeatured=true" className="section-link">See All <FiArrowRight /></Link>
              </div>
              <div className="products-grid">
                {featured.map(p => <ProductCard key={p._id} product={p} />)}
              </div>
            </section>
          )}

          {trending.length > 0 && (
            <section className="section container" style={{ background: "var(--bg-light)", borderRadius: 16, padding: "32px 24px", margin: "0 16px" }}>
              <div className="section-header">
                <h2 className="section-title">🔥 Trending Now</h2>
                <Link to="/products?isTrending=true" className="section-link">See All <FiArrowRight /></Link>
              </div>
              <div className="products-grid">
                {trending.map(p => <ProductCard key={p._id} product={p} />)}
              </div>
            </section>
          )}

          {newArrivals.length > 0 && (
            <section className="section container">
              <div className="section-header">
                <h2 className="section-title">✨ New Arrivals</h2>
                <Link to="/products?isNewArrival=true" className="section-link">See All <FiArrowRight /></Link>
              </div>
              <div className="products-grid">
                {newArrivals.map(p => <ProductCard key={p._id} product={p} />)}
              </div>
            </section>
          )}

          {featured.length === 0 && trending.length === 0 && (
            <div className="container" style={{ textAlign: "center", padding: "60px 0" }}>
              <div style={{ fontSize: 64, marginBottom: 16 }}>🛍️</div>
              <h3 style={{ fontSize: 20, marginBottom: 8 }}>No products yet</h3>
              <p style={{ color: "var(--gray)", marginBottom: 24 }}>Admin can add products from the admin panel</p>
              <Link to="/products" className="btn btn-primary">Browse All Products</Link>
            </div>
          )}
        </>
      )}

      {/* App Download Banner */}
      <section className="app-banner">
        <div className="app-banner-inner">
          <div>
            <h3>Shop Anywhere, Anytime</h3>
            <p>Get the best deals right on your phone</p>
            <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
              <button className="store-btn">📱 App Store</button>
              <button className="store-btn">🤖 Google Play</button>
            </div>
          </div>
          <div style={{ fontSize: 80 }}>📱</div>
        </div>
      </section>
    </div>
  );
}
