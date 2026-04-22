import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productAPI } from '../services/api';
import ProductCard from '../components/ProductCard';
import { CATEGORIES } from '../utils/constants';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await productAPI.getAll({ search, category, page, limit: 12 });
      setProducts(res.data.products);
      setTotalPages(res.data.pages);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchProducts, 300);
    return () => clearTimeout(timer);
  }, [search, category, page]);

  return (
    <main>
      {/* ── Hero ── */}
      <section style={hero}>
        <div style={heroInner}>
          <div style={heroBadge}>🇹🇿 Built for Africa</div>
          <h1 style={heroTitle}>
            Sell Digital Products<br />
            <span style={heroAccent}>with Mobile Money</span>
          </h1>
          <p style={heroSub}>
            Upload your ebook, course, or template. Share the link.
            Get paid instantly via M-Pesa or Airtel Money.
          </p>
          <div style={heroCTA}>
            <Link to="/register?role=seller" className="btn btn-yellow btn-lg">
              🚀 Start Selling Free
            </Link>
            <Link to="/register" className="btn btn-outline btn-lg" style={{ color: '#fff', borderColor: '#fff' }}>
              Browse Products
            </Link>
          </div>
          <div style={heroStats}>
            <div style={stat}><strong>3 steps</strong><span>to earn</span></div>
            <div style={statDivider} />
            <div style={stat}><strong>M-Pesa</strong><span>supported</span></div>
            <div style={statDivider} />
            <div style={stat}><strong>Instant</strong><span>delivery</span></div>
          </div>
        </div>
      </section>

      {/* ── Search + Filter ── */}
      <section style={searchSection}>
        <div className="container">
          <div style={searchRow}>
            <div style={searchWrap}>
              <span style={searchIcon}>🔍</span>
              <input
                style={searchInput}
                placeholder="Search products…"
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
            <div style={filterRow}>
              <button
                style={{ ...filterBtn, ...(category === '' ? filterBtnActive : {}) }}
                onClick={() => { setCategory(''); setPage(1); }}
              >
                All
              </button>
              {CATEGORIES.map(c => (
                <button
                  key={c.value}
                  style={{ ...filterBtn, ...(category === c.value ? filterBtnActive : {}) }}
                  onClick={() => { setCategory(c.value); setPage(1); }}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Products Grid ── */}
      <section style={gridSection}>
        <div className="container">
          {loading ? (
            <div className="page-loader"><div className="spinner" /></div>
          ) : products.length === 0 ? (
            <div style={empty}>
              <div style={emptyIcon}>📦</div>
              <h3 style={emptyTitle}>No products found</h3>
              <p style={emptyText}>Try different search terms or browse all categories.</p>
            </div>
          ) : (
            <>
              <div style={grid}>
                {products.map(p => <ProductCard key={p._id} product={p} />)}
              </div>
              {totalPages > 1 && (
                <div style={pagination}>
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >← Prev</button>
                  <span style={pageInfo}>Page {page} of {totalPages}</span>
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                  >Next →</button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* ── How it works ── */}
      <section style={howSection}>
        <div className="container">
          <h2 style={howTitle}>How Sokofy Works</h2>
          <div style={howGrid}>
            {[
              { icon: '📤', step: '1', title: 'Upload', text: 'Upload your digital product — PDF, course, template, or any file.' },
              { icon: '🔗', step: '2', title: 'Share', text: 'Share your product link on WhatsApp, Instagram, or anywhere.' },
              { icon: '💰', step: '3', title: 'Get Paid', text: 'Buyers pay via M-Pesa or Airtel. Your earnings are tracked in real time.' },
            ].map(item => (
              <div key={item.step} style={howCard}>
                <div style={howStep}>{item.step}</div>
                <div style={howIcon}>{item.icon}</div>
                <h3 style={howCardTitle}>{item.title}</h3>
                <p style={howCardText}>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const hero = {
  background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 60%, #14532D 100%)',
  padding: '4rem 1rem 3.5rem',
  textAlign: 'center',
};
const heroInner = { maxWidth: 640, margin: '0 auto' };
const heroBadge = {
  display: 'inline-block', background: 'rgba(250,204,21,0.15)', color: '#FACC15',
  padding: '4px 14px', borderRadius: 99, fontSize: '0.82rem', fontWeight: 600,
  marginBottom: '1.25rem', border: '1px solid rgba(250,204,21,0.3)',
};
const heroTitle = {
  fontSize: 'clamp(1.8rem, 5vw, 2.8rem)', fontWeight: 800,
  color: '#fff', lineHeight: 1.18, marginBottom: '1rem',
};
const heroAccent = { color: '#22C55E' };
const heroSub = {
  color: '#94A3B8', fontSize: '1rem', lineHeight: 1.7, marginBottom: '2rem',
};
const heroCTA = { display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '2.5rem' };
const heroStats = { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1.5rem' };
const stat = { display: 'flex', flexDirection: 'column', gap: 2, color: '#94A3B8', fontSize: '0.82rem' };
const statDivider = { width: 1, height: 30, background: '#334155' };
const searchSection = { background: '#fff', borderBottom: '1px solid #E2E8F0', padding: '1rem 0' };
const searchRow = { display: 'flex', flexDirection: 'column', gap: '0.75rem' };
const searchWrap = {
  display: 'flex', alignItems: 'center', gap: '0.5rem',
  border: '2px solid #E2E8F0', borderRadius: 12, padding: '0.6rem 1rem',
  background: '#F8FAFC',
};
const searchIcon = { fontSize: '1rem' };
const searchInput = {
  flex: 1, border: 'none', background: 'none', fontSize: '0.95rem',
  color: '#0F172A', outline: 'none', fontFamily: 'Sora, sans-serif',
};
const filterRow = { display: 'flex', gap: '0.5rem', flexWrap: 'wrap' };
const filterBtn = {
  padding: '0.4rem 0.9rem', borderRadius: 99, border: '1px solid #E2E8F0',
  background: '#F1F5F9', color: '#475569', fontSize: '0.8rem', fontWeight: 600,
  cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'Sora, sans-serif',
};
const filterBtnActive = { background: '#16A34A', color: '#fff', border: '1px solid #16A34A' };
const gridSection = { padding: '2rem 0 3rem' };
const grid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
  gap: '1.25rem',
};
const empty = { textAlign: 'center', padding: '4rem 1rem' };
const emptyIcon = { fontSize: '3rem', marginBottom: '1rem' };
const emptyTitle = { fontSize: '1.1rem', fontWeight: 700, color: '#0F172A', marginBottom: '0.5rem' };
const emptyText = { color: '#64748B', fontSize: '0.9rem' };
const pagination = { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '2rem' };
const pageInfo = { color: '#64748B', fontSize: '0.88rem' };
const howSection = { background: '#F8FAFC', padding: '4rem 0', borderTop: '1px solid #E2E8F0' };
const howTitle = { textAlign: 'center', fontSize: '1.6rem', fontWeight: 800, color: '#0F172A', marginBottom: '2.5rem' };
const howGrid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' };
const howCard = {
  background: '#fff', borderRadius: 16, padding: '1.75rem', border: '1px solid #E2E8F0',
  textAlign: 'center', position: 'relative',
};
const howStep = {
  position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)',
  background: '#16A34A', color: '#fff', width: 26, height: 26, borderRadius: '50%',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontSize: '0.8rem', fontWeight: 800,
};
const howIcon = { fontSize: '2.2rem', marginBottom: '0.75rem', marginTop: '0.5rem' };
const howCardTitle = { fontSize: '1rem', fontWeight: 700, color: '#0F172A', marginBottom: '0.4rem' };
const howCardText = { fontSize: '0.85rem', color: '#64748B', lineHeight: 1.6 };
