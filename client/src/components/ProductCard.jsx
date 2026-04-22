import { Link } from 'react-router-dom';
import { formatTZS, getCategoryLabel, truncate } from '../utils/helpers';

export default function ProductCard({ product }) {
  const { title, description, price, coverImage, category, owner, slug, totalSales } = product;

  return (
    <Link to={`/p/${slug}`} style={styles.card}>
      {/* Cover image or placeholder */}
      <div style={styles.coverWrap}>
        {coverImage ? (
          <img src={coverImage} alt={title} style={styles.cover} />
        ) : (
          <div style={styles.coverPlaceholder}>
            <span style={styles.placeholderIcon}>
              {category === 'ebook' ? '📚' :
               category === 'course' ? '🎓' :
               category === 'template' ? '📋' :
               category === 'video' ? '🎬' : '📦'}
            </span>
          </div>
        )}
        <span style={styles.categoryBadge}>{getCategoryLabel(category)}</span>
      </div>

      <div style={styles.body}>
        <h3 style={styles.title}>{truncate(title, 55)}</h3>
        {description && (
          <p style={styles.description}>{truncate(description, 80)}</p>
        )}

        <div style={styles.footer}>
          <div>
            <div style={styles.price}>{formatTZS(price)}</div>
            {totalSales > 0 && (
              <div style={styles.sales}>{totalSales} sold</div>
            )}
          </div>
          <div style={styles.sellerRow}>
            <div style={styles.sellerAvatar}>
              {(owner?.storeName || owner?.name || 'S')?.charAt(0).toUpperCase()}
            </div>
            <span style={styles.sellerName}>
              {truncate(owner?.storeName || owner?.name || 'Seller', 18)}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

const styles = {
  card: {
    display: 'flex',
    flexDirection: 'column',
    background: '#fff',
    borderRadius: 16,
    border: '1px solid #E2E8F0',
    overflow: 'hidden',
    textDecoration: 'none',
    color: 'inherit',
    transition: 'transform 0.18s, box-shadow 0.18s',
    cursor: 'pointer',
  },
  coverWrap: {
    position: 'relative',
    width: '100%',
    aspectRatio: '16/9',
    background: '#F1F5F9',
    overflow: 'hidden',
  },
  cover: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  coverPlaceholder: {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #DCFCE7 0%, #F0FDF4 100%)',
  },
  placeholderIcon: {
    fontSize: '2.8rem',
  },
  categoryBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    background: 'rgba(15,23,42,0.75)',
    color: '#fff',
    padding: '3px 10px',
    borderRadius: 99,
    fontSize: '0.72rem',
    fontWeight: 600,
    backdropFilter: 'blur(4px)',
  },
  body: {
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
    flex: 1,
  },
  title: {
    fontSize: '0.97rem',
    fontWeight: 700,
    color: '#0F172A',
    lineHeight: 1.35,
  },
  description: {
    fontSize: '0.82rem',
    color: '#64748B',
    lineHeight: 1.5,
  },
  footer: {
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 'auto',
    paddingTop: '0.6rem',
  },
  price: {
    fontSize: '1.05rem',
    fontWeight: 800,
    color: '#16A34A',
  },
  sales: {
    fontSize: '0.75rem',
    color: '#94A3B8',
    marginTop: 2,
  },
  sellerRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.35rem',
  },
  sellerAvatar: {
    width: 24,
    height: 24,
    borderRadius: '50%',
    background: '#FACC15',
    color: '#0F172A',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.7rem',
    fontWeight: 700,
  },
  sellerName: {
    fontSize: '0.78rem',
    color: '#64748B',
    fontWeight: 500,
  },
};
