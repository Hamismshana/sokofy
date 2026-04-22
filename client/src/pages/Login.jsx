import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../store/authContext';
import { getApiError } from '../utils/helpers';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.email || !form.password) return toast.error('Please fill all fields.');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Karibu, ${user.name}! 👋`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={wrap}>
      <div style={card}>
        <div style={logo}>𝕊 sokofy</div>
        <h1 style={title}>Ingia kwenye akaunti</h1>
        <p style={sub}>Welcome back — log in to continue</p>

        <form onSubmit={handleSubmit} style={form}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              className="form-input"
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              autoFocus
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="form-input"
              type="password"
              name="password"
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            style={{ marginTop: '0.5rem', padding: '0.9rem' }}
            disabled={loading}
          >
            {loading ? 'Logging in…' : 'Log In'}
          </button>
        </form>

        <p style={footer}>
          Don't have an account?{' '}
          <Link to="/register" style={link}>Create one free</Link>
        </p>
      </div>
    </main>
  );
}

const wrap = {
  minHeight: '90vh', display: 'flex', alignItems: 'center',
  justifyContent: 'center', padding: '1rem',
  background: 'linear-gradient(135deg, #F0FDF4 0%, #F8FAFC 100%)',
};
const card = {
  background: '#fff', borderRadius: 20, padding: '2.5rem',
  width: '100%', maxWidth: 420, boxShadow: '0 8px 40px rgba(0,0,0,0.10)',
  border: '1px solid #E2E8F0',
};
const logo = {
  fontSize: '1.5rem', fontWeight: 800, color: '#0F172A',
  marginBottom: '1.5rem', letterSpacing: '-0.04em',
};
const title = { fontSize: '1.4rem', fontWeight: 800, color: '#0F172A', marginBottom: '0.25rem' };
const sub = { color: '#64748B', fontSize: '0.88rem', marginBottom: '1.75rem' };
const form = { display: 'flex', flexDirection: 'column', gap: '1rem' };
const footer = { textAlign: 'center', fontSize: '0.88rem', color: '#64748B', marginTop: '1.5rem' };
const link = { color: '#16A34A', fontWeight: 700 };
