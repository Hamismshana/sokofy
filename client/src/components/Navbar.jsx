import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../store/authContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.inner}>
        {/* Logo */}
        <Link to="/" style={styles.logo}>
          <span style={styles.logoIcon}>𝕊</span>
          <span style={styles.logoText}>sokofy</span>
        </Link>

        {/* Desktop nav */}
        <div style={styles.links}>
          <Link to="/" style={{
            ...styles.navLink,
            ...(location.pathname === '/' ? styles.navLinkActive : {})
          }}>
            Browse
          </Link>

          {user ? (
            <>
              <Link to="/dashboard" style={{
                ...styles.navLink,
                ...(location.pathname === '/dashboard' ? styles.navLinkActive : {})
              }}>
                {user.role === 'seller' ? 'My Store' : 'My Purchases'}
              </Link>
              <button onClick={handleLogout} style={styles.logoutBtn}>
                Logout
              </button>
              <div style={styles.avatar}>
                {user.name?.charAt(0).toUpperCase()}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" style={styles.navLink}>Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Start Selling
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          style={styles.burger}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span style={{ ...styles.burgerBar, ...(menuOpen ? styles.burgerBar1Open : {}) }} />
          <span style={{ ...styles.burgerBar, opacity: menuOpen ? 0 : 1 }} />
          <span style={{ ...styles.burgerBar, ...(menuOpen ? styles.burgerBar3Open : {}) }} />
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={styles.mobileMenu}>
          <Link to="/" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>Browse</Link>
          {user ? (
            <>
              <Link to="/dashboard" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>
                {user.role === 'seller' ? 'My Store' : 'My Purchases'}
              </Link>
              <button onClick={handleLogout} style={styles.mobileLinkBtn}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>Login</Link>
              <Link to="/register" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>Register</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}

const styles = {
  nav: {
    background: '#0F172A',
    borderBottom: '1px solid #1E293B',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  inner: {
    maxWidth: 1100,
    margin: '0 auto',
    padding: '0 1rem',
    height: 60,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    textDecoration: 'none',
  },
  logoIcon: {
    fontSize: '1.6rem',
    color: '#FACC15',
    fontWeight: 800,
  },
  logoText: {
    fontSize: '1.2rem',
    fontWeight: 700,
    color: '#FFFFFF',
    letterSpacing: '-0.03em',
  },
  links: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
    '@media(max-width:768px)': { display: 'none' },
  },
  navLink: {
    color: '#94A3B8',
    fontSize: '0.92rem',
    fontWeight: 500,
    textDecoration: 'none',
    transition: 'color 0.2s',
  },
  navLinkActive: {
    color: '#22C55E',
  },
  logoutBtn: {
    background: 'none',
    border: 'none',
    color: '#94A3B8',
    fontSize: '0.92rem',
    fontWeight: 500,
    cursor: 'pointer',
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: '50%',
    background: '#16A34A',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.85rem',
    fontWeight: 700,
  },
  burger: {
    display: 'none',
    flexDirection: 'column',
    gap: 5,
    background: 'none',
    border: 'none',
    padding: 4,
    cursor: 'pointer',
  },
  burgerBar: {
    display: 'block',
    width: 22,
    height: 2,
    background: '#fff',
    borderRadius: 2,
    transition: 'all 0.2s',
  },
  mobileMenu: {
    display: 'flex',
    flexDirection: 'column',
    background: '#1E293B',
    padding: '0.75rem 1rem',
    borderTop: '1px solid #334155',
  },
  mobileLink: {
    color: '#CBD5E1',
    padding: '0.75rem 0',
    fontSize: '0.95rem',
    fontWeight: 500,
    borderBottom: '1px solid #334155',
    textDecoration: 'none',
  },
  mobileLinkBtn: {
    background: 'none',
    border: 'none',
    color: '#CBD5E1',
    padding: '0.75rem 0',
    fontSize: '0.95rem',
    fontWeight: 500,
    textAlign: 'left',
    cursor: 'pointer',
  },
};
