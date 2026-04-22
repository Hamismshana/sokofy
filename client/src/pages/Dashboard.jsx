import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { dashboardAPI, orderAPI } from '../services/api';
import { useAuth } from '../store/authContext';
import UploadProduct from '../components/UploadProduct';
import { formatTZS, formatDate, getCategoryLabel, getWhatsAppLink, getApiError } from '../utils/helpers';
import { APP_URL } from '../utils/constants';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await dashboardAPI.get();
      setData(res.data);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  const isSeller = user?.role === 'seller';

  return (
    <main style={wrap}>
      <div className="container">
        {/* ── Header ── */}
        <div style={header}>
          <div>
            <h1 style={title}>
              {isSeller ? '🏪 My Store' : '🛒 My Purchases'}
            </h1>
            <p style={sub}>Karibu, {user?.name}!</p>
          </div>
          {isSeller && (
            <button
              className="btn btn-primary"
              onClick={() => setShowUpload(!showUpload)}
            >
              {showUpload ? '✕ Cancel' : '＋ Upload Product'}
            </button>
          )}
        </div>

        {/* ── Upload Form ── */}
        {showUpload && isSeller && (
          <div style={{ marginBottom: '2rem' }}>
            <UploadProduct
              onSuccess={() => { setShowUpload(false); load(); }}
              onCancel={() => setShowUpload(false)}
            />
          </div>
        )}

        {isSeller ? (
          <SellerView data={data} onRefresh={load} />
        ) : (
          <BuyerView data={data} />
        )}
      </div>
    </main>
  );
}

// ── Seller Dashboard ───────────────────────────────────────────────────────────
function SellerView({ data, onRefresh }) {
  const { stats, products, recentSales } = data || {};

  return (
    <>
      {/* Stats */}
      <div style={statsGrid}>
        <StatCard label="Total Earnings" value={formatTZS(stats?.totalEarnings || 0)} icon="💰" color="#16A34A" />
        <StatCard label="Total Sales" value={stats?.totalSales || 0} icon="🛒" color="#3B82F6" />
        <StatCard label="Products" value={stats?.totalProducts || 0} icon="📦" color="#8B5CF6" />
      </div>

      {/* Products list */}
      <section style={section}>
        <h2 style={sectionTitle}>My Products</h2>
        {!products?.length ? (
          <div style={empty}>
            <div style={{ fontSize: '2.5rem' }}>📦</div>
            <p>No products yet. Upload your first one!</p>
          </div>
        ) : (
          <div style={productList}>
            {products.map(p => (
              <div key={p._id} style={productRow}>
                <div style={productInfo}>
                  <div style={productCover}>
                    {p.category === 'ebook' ? '📚' : p.category === 'course' ? '🎓' : '📦'}
                  </div>
                  <div>
                    <div style={productTitle}>{p.title}</div>
                    <div style={productMeta}>
                      {getCategoryLabel(p.category)} · {formatTZS(p.price)} ·{' '}
                      <span style={{ color: p.isActive ? '#16A34A' : '#EF4444' }}>
                        {p.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                </div>
                <div style={productActions}>
                  <div style={salesBadge}>{p.totalSales || 0} sold</div>
                  <a
                    href={getWhatsAppLink(p, APP_URL)}
                    target="_blank"
                    rel="noreferrer"
                    style={waBtn}
                    title="Share on WhatsApp"
                  >
                    💬 Share
                  </a>
                  <Link
                    to={`/p/${p.slug}`}
                    style={viewBtn}
                    target="_blank"
                  >
                    👁 View
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent sales */}
      <section style={section}>
        <h2 style={sectionTitle}>Recent Sales</h2>
        {!recentSales?.length ? (
          <div style={empty}><p>No sales yet. Share your products to get started!</p></div>
        ) : (
          <div style={salesTable}>
            <div style={tableHead}>
              <span>Product</span>
              <span>Buyer</span>
              <span>Amount</span>
              <span>Date</span>
            </div>
            {recentSales.map(sale => (
              <div key={sale._id} style={tableRow}>
                <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{sale.product?.title}</span>
                <span style={{ color: '#64748B', fontSize: '0.85rem' }}>{sale.buyer?.name}</span>
                <span style={{ color: '#16A34A', fontWeight: 700 }}>{formatTZS(sale.amount)}</span>
                <span style={{ color: '#94A3B8', fontSize: '0.82rem' }}>{formatDate(sale.createdAt)}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

// ── Buyer Dashboard ────────────────────────────────────────────────────────────
function BuyerView({ data }) {
  const { stats, purchases } = data || {};

  return (
    <>
      <div style={statsGrid}>
        <StatCard label="Purchases" value={stats?.totalPurchases || 0} icon="🛒" color="#16A34A" />
        <StatCard label="Total Spent" value={formatTZS(stats?.totalSpent || 0)} icon="💳" color="#F59E0B" />
      </div>

      <section style={section}>
        <h2 style={sectionTitle}>My Downloads</h2>
        {!purchases?.length ? (
          <div style={empty}>
            <div style={{ fontSize: '2.5rem' }}>🛒</div>
            <p>No purchases yet. <Link to="/" style={{ color: '#16A34A', fontWeight: 700 }}>Browse products</Link></p>
          </div>
        ) : (
          <div style={productList}>
            {purchases.map(order => (
              <div key={order._id} style={productRow}>
                <div style={productInfo}>
                  <div style={productCover}>
                    {order.product?.category === 'ebook' ? '📚' : '📦'}
                  </div>
                  <div>
                    <div style={productTitle}>{order.product?.title}</div>
                    <div style={productMeta}>
                      {formatTZS(order.amount)} · {formatDate(order.createdAt)}
                      {order.seller && ` · by ${order.seller.storeName || order.seller.name}`}
                    </div>
                  </div>
                </div>
                <a
                  href={orderAPI.getDownloadUrl(order.downloadToken)}
                  target="_blank"
                  rel="noreferrer"
                  style={dlBtn}
                >
                  ⬇️ Download
                </a>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

// ── StatCard ───────────────────────────────────────────────────────────────────
function StatCard({ label, value, icon, color }) {
  return (
    <div style={statCard}>
      <div style={{ ...statIcon, background: color + '18', color }}>{icon}</div>
      <div style={statValue}>{value}</div>
      <div style={statLabel}>{label}</div>
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const wrap = { padding: '2rem 0 4rem', minHeight: '80vh' };
const header = {
  display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
  marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem',
};
const title = { fontSize: '1.6rem', fontWeight: 800, color: '#0F172A', marginBottom: 4 };
const sub = { color: '#64748B', fontSize: '0.9rem' };
const statsGrid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', marginBottom: '2rem' };
const statCard = {
  background: '#fff', borderRadius: 14, padding: '1.25rem',
  border: '1px solid #E2E8F0', textAlign: 'center',
};
const statIcon = { width: 44, height: 44, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', margin: '0 auto 0.75rem' };
const statValue = { fontSize: '1.5rem', fontWeight: 800, color: '#0F172A' };
const statLabel = { fontSize: '0.8rem', color: '#64748B', marginTop: 4 };
const section = { marginBottom: '2rem' };
const sectionTitle = { fontSize: '1.1rem', fontWeight: 700, color: '#0F172A', marginBottom: '1rem' };
const productList = { display: 'flex', flexDirection: 'column', gap: '0.75rem' };
const productRow = {
  background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12,
  padding: '0.9rem 1rem', display: 'flex', alignItems: 'center',
  justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap',
};
const productInfo = { display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 };
const productCover = {
  width: 42, height: 42, borderRadius: 8, background: '#F0FDF4',
  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem',
  flexShrink: 0,
};
const productTitle = { fontWeight: 700, fontSize: '0.92rem', color: '#0F172A' };
const productMeta = { fontSize: '0.78rem', color: '#64748B', marginTop: 2 };
const productActions = { display: 'flex', gap: '0.5rem', alignItems: 'center', flexShrink: 0 };
const salesBadge = {
  background: '#F0FDF4', color: '#16A34A', padding: '2px 10px',
  borderRadius: 99, fontSize: '0.78rem', fontWeight: 700,
};
const waBtn = {
  background: '#16A34A', color: '#fff', padding: '0.4rem 0.75rem',
  borderRadius: 8, fontSize: '0.8rem', fontWeight: 600, textDecoration: 'none',
};
const viewBtn = {
  background: '#F1F5F9', color: '#475569', padding: '0.4rem 0.75rem',
  borderRadius: 8, fontSize: '0.8rem', fontWeight: 600, textDecoration: 'none',
};
const dlBtn = {
  background: '#0F172A', color: '#22C55E', padding: '0.5rem 1rem',
  borderRadius: 8, fontSize: '0.82rem', fontWeight: 700, textDecoration: 'none',
  whiteSpace: 'nowrap',
};
const empty = { textAlign: 'center', padding: '2.5rem', color: '#64748B', fontSize: '0.9rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' };
const salesTable = { background: '#fff', borderRadius: 12, border: '1px solid #E2E8F0', overflow: 'hidden' };
const tableHead = {
  display: 'grid', gridTemplateColumns: '2fr 1.5fr 1fr 1fr',
  padding: '0.65rem 1rem', background: '#F8FAFC',
  fontSize: '0.78rem', fontWeight: 700, color: '#475569',
  borderBottom: '1px solid #E2E8F0',
};
const tableRow = {
  display: 'grid', gridTemplateColumns: '2fr 1.5fr 1fr 1fr',
  padding: '0.75rem 1rem', borderBottom: '1px solid #F1F5F9',
  alignItems: 'center',
};
