import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { productAPI, orderAPI } from '../services/api';
import { useAuth } from '../store/authContext';
import PaymentModal from '../components/PaymentModal';
import { formatTZS, getCategoryLabel, formatDate, formatFileSize, getWhatsAppLink, getApiError } from '../utils/helpers';
import { APP_URL } from '../utils/constants';

export default function ProductDetail() {
  const { slug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [purchased, setPurchased] = useState(null); // downloadToken if purchased

  useEffect(() => {
    productAPI.getOne(slug)
      .then(res => setProduct(res.data.product))
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  if (!product) return null;

  const isSeller = user && String(user._id) === String(product.owner?._id);
  const shareUrl = `${APP_URL}/p/${product.slug}`;
  const waLink = getWhatsAppLink(product, APP_URL);

  const handleBuy = () => {
    if (!user) return navigate('/login');
    setShowModal(true);
  };

  return (
    <main style={wrap}>
      <div className="container" style={inner}>
        {/* Left — Cover & Share */}
        <div style={left}>
          <div style={coverBox}>
            {product.coverImage ? (
              <img src={product.coverImage} alt={product.title} style={coverImg} />
            ) : (
              <div style={coverPlaceholder}>
                <span style={{ fontSize: '5rem' }}>
                  {product.category === 'ebook' ? '📚' :
                   product.category === 'course' ? '🎓' :
                   product.category === 'template' ? '📋' : '📦'}
                </span>
              </div>
            )}
          </div>

          {/* Share section */}
          <div style={shareBox}>
            <div style={shareTitle}>📤 Share this product</div>
            <div style={shareUrl_} title={shareUrl}>{shareUrl}</div>
            <div style={shareBtns}>
              <a href={waLink} target="_blank" rel="noreferrer" style={waBtn}>
                <span>💬</span> Share on WhatsApp
              </a>
              <button
                style={copyBtn}
                onClick={() => {
                  navigator.clipboard.writeText(shareUrl);
                }}
              >
                📋 Copy Link
              </button>
            </div>
          </div>

          {/* Product meta */}
          <div style={metaBox}>
            <div style={metaRow}><span>📂 Type</span><span>{getCategoryLabel(product.category)}</span></div>
            {product.fileSize && <div style={metaRow}><span>📦 Size</span><span>{formatFileSize(product.fileSize)}</span></div>}
            <div style={metaRow}><span>📅 Listed</span><span>{formatDate(product.createdAt)}</span></div>
            <div style={metaRow}><span>🛒 Sold</span><span>{product.totalSales || 0} copies</span></div>
          </div>
        </div>

        {/* Right — Details & CTA */}
        <div style={right}>
          {/* Seller info */}
          <Link to="/" style={sellerRow}>
            <div style={sellerAvatar}>
              {(product.owner?.storeName || product.owner?.name || 'S').charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={sellerName}>{product.owner?.storeName || product.owner?.name}</div>
              <div style={sellerLabel}>Verified Seller</div>
            </div>
          </Link>

          <h1 style={titleStyle}>{product.title}</h1>

          {product.description && (
            <p style={descStyle}>{product.description}</p>
          )}

          {/* Price & CTA */}
          <div style={priceBox}>
            <div style={priceLabel}>Price</div>
            <div style={priceValue}>{formatTZS(product.price)}</div>
          </div>

          {purchased ? (
            <a
              href={orderAPI.getDownloadUrl(purchased)}
              style={downloadBtn}
              target="_blank"
              rel="noreferrer"
            >
              ⬇️ Download Your Purchase
            </a>
          ) : isSeller ? (
            <div style={ownerNote}>
              ℹ️ This is your product. Buyers will see a Pay button here.
            </div>
          ) : (
            <button style={buyBtn} onClick={handleBuy}>
              💳 Buy Now — {formatTZS(product.price)}
            </button>
          )}

          <div style={guaranteeRow}>
            <span>🔒 Secure payment</span>
            <span>⚡ Instant delivery</span>
            <span>📱 M-Pesa supported</span>
          </div>
        </div>
      </div>

      {showModal && (
        <PaymentModal
          product={product}
          onClose={() => setShowModal(false)}
          onSuccess={(token) => {
            setShowModal(false);
            setPurchased(token);
          }}
        />
      )}
    </main>
  );
}

const wrap = { minHeight: '80vh', padding: '2rem 0 4rem' };
const inner = { display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '2.5rem', alignItems: 'start' };
const left = { display: 'flex', flexDirection: 'column', gap: '1rem' };
const coverBox = {
  borderRadius: 16, overflow: 'hidden',
  border: '1px solid #E2E8F0', background: '#F1F5F9',
  aspectRatio: '4/3', display: 'flex', alignItems: 'center', justifyContent: 'center',
};
const coverImg = { width: '100%', height: '100%', objectFit: 'cover' };
const coverPlaceholder = {
  width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
  background: 'linear-gradient(135deg, #DCFCE7 0%, #F0FDF4 100%)',
};
const shareBox = {
  background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, padding: '1rem',
};
const shareTitle = { fontWeight: 700, fontSize: '0.88rem', color: '#0F172A', marginBottom: 8 };
const shareUrl_ = {
  background: '#F8FAFC', borderRadius: 8, padding: '0.5rem 0.75rem',
  fontSize: '0.78rem', color: '#475569', overflowX: 'auto',
  whiteSpace: 'nowrap', marginBottom: 10, fontFamily: 'DM Mono, monospace',
};
const shareBtns = { display: 'flex', gap: '0.5rem' };
const waBtn = {
  flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
  background: '#16A34A', color: '#fff', padding: '0.55rem', borderRadius: 8,
  fontSize: '0.82rem', fontWeight: 600, textDecoration: 'none',
};
const copyBtn = {
  flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
  background: '#F1F5F9', color: '#475569', padding: '0.55rem', borderRadius: 8,
  fontSize: '0.82rem', fontWeight: 600, border: 'none', cursor: 'pointer',
  fontFamily: 'Sora, sans-serif',
};
const metaBox = { background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden' };
const metaRow = {
  display: 'flex', justifyContent: 'space-between',
  padding: '0.65rem 1rem', fontSize: '0.85rem',
  borderBottom: '1px solid #F1F5F9', color: '#475569',
};
const right = { display: 'flex', flexDirection: 'column', gap: '1.25rem' };
const sellerRow = {
  display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none',
};
const sellerAvatar = {
  width: 40, height: 40, borderRadius: '50%', background: '#FACC15',
  color: '#0F172A', display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontSize: '1rem', fontWeight: 800,
};
const sellerName = { fontWeight: 700, fontSize: '0.92rem', color: '#0F172A' };
const sellerLabel = { fontSize: '0.75rem', color: '#16A34A', fontWeight: 600 };
const titleStyle = { fontSize: 'clamp(1.3rem, 3vw, 1.9rem)', fontWeight: 800, color: '#0F172A', lineHeight: 1.25 };
const descStyle = { color: '#475569', fontSize: '0.93rem', lineHeight: 1.75 };
const priceBox = {
  background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 12, padding: '1rem 1.25rem',
};
const priceLabel = { color: '#16A34A', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 };
const priceValue = { color: '#15803D', fontSize: '2rem', fontWeight: 800 };
const buyBtn = {
  padding: '1rem', background: '#16A34A', color: '#fff', border: 'none',
  borderRadius: 14, fontSize: '1.05rem', fontWeight: 700, cursor: 'pointer',
  transition: 'all 0.2s', fontFamily: 'Sora, sans-serif', width: '100%',
};
const downloadBtn = {
  display: 'block', textAlign: 'center',
  padding: '1rem', background: '#0F172A', color: '#22C55E',
  borderRadius: 14, fontSize: '1rem', fontWeight: 700, textDecoration: 'none',
};
const ownerNote = {
  background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 10,
  padding: '0.85rem 1rem', fontSize: '0.85rem', color: '#92400E',
};
const guaranteeRow = {
  display: 'flex', gap: '1rem', flexWrap: 'wrap',
  fontSize: '0.8rem', color: '#64748B', fontWeight: 500,
};
