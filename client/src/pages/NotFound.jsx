import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main style={wrap}>
      <div style={inner}>
        <div style={code}>404</div>
        <h1 style={title}>Ukurasa Haukupatikana</h1>
        <p style={sub}>The page you're looking for doesn't exist or has been moved.</p>
        <Link to="/" className="btn btn-primary">← Back to Home</Link>
      </div>
    </main>
  );
}

const wrap = {
  minHeight: '80vh', display: 'flex', alignItems: 'center',
  justifyContent: 'center', textAlign: 'center', padding: '2rem',
};
const inner = { maxWidth: 400 };
const code = {
  fontSize: '6rem', fontWeight: 900, color: '#E2E8F0',
  lineHeight: 1, marginBottom: '1rem',
};
const title = { fontSize: '1.4rem', fontWeight: 800, color: '#0F172A', marginBottom: '0.5rem' };
const sub = { color: '#64748B', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: 1.6 };
