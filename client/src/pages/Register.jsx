import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../store/authContext';
import { getApiError } from '../utils/helpers';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const defaultRole = searchParams.get('role') === 'seller' ? 'seller' : 'buyer';

  const [form, setForm] = useState({
    name: '', email: '', password: '', role: defaultRole, storeName: '', phone: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return toast.error('Please fill all required fields.');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters.');
    setLoading(true);
    try {
      const user = await register(form);
      toast.success(`Account created! Karibu, ${user.name}! 🎉`);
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
        <h1 style={title}>Create your account</h1>
        <p style={sub}>Join thousands of creators earning online</p>

        {/* Role toggle */}
        <div style={roleRow}>
          <button
            type="button"
            style={{ ...roleBtn, ...(form.role === 'buyer' ? roleBtnActive : {}) }}
            onClick={() => setForm({ ...form, role: 'buyer' })}
          >
            🛒 I'm a Buyer
          </button>
          <button
            type="button"
            style={{ ...roleBtn, ...(form.role === 'seller' ? roleBtnActive : {}) }}
            onClick={() => setForm({ ...form, role: 'seller' })}
          >
            🏪 I'm a Seller
          </button>
        </div>

        <form onSubmit={handleSubmit} style={form_}>
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input
              className="form-input"
              name="name"
              placeholder="John Mwangi"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          {form.role === 'seller' && (
            <div className="form-group">
              <label className="form-label">Store Name</label>
              <input
                className="form-input"
                name="storeName"
                placeholder="e.g. TechZone TZ"
                value={form.storeName}
                onChange={handleChange}
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address *</label>
            <input
              className="form-input"
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Phone (optional)</label>
            <input
              className="form-input"
              type="tel"
              name="phone"
              placeholder="0712 345 678"
              value={form.phone}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password *</label>
            <input
              className="form-input"
              type="password"
              name="password"
              placeholder="Min. 6 characters"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          {form.role === 'seller' && (
            <div style={sellerNote}>
              🎉 As a seller, you can upload products and start earning immediately via M-Pesa.
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-full"
            style={{ padding: '0.9rem' }}
            disabled={loading}
          >
            {loading ? 'Creating account…' : 'Create Account Free'}
          </button>
        </form>

        <p style={footer}>
          Already have an account?{' '}
          <Link to="/login" style={link}>Log in</Link>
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
  width: '100%', maxWidth: 440, boxShadow: '0 8px 40px rgba(0,0,0,0.10)',
  border: '1px solid #E2E8F0',
};
const logo = {
  fontSize: '1.5rem', fontWeight: 800, color: '#0F172A',
  marginBottom: '1.5rem', letterSpacing: '-0.04em',
};
const title = { fontSize: '1.4rem', fontWeight: 800, color: '#0F172A', marginBottom: '0.25rem' };
const sub = { color: '#64748B', fontSize: '0.88rem', marginBottom: '1.25rem' };
const roleRow = { display: 'flex', gap: '0.75rem', marginBottom: '1.25rem' };
const roleBtn = {
  flex: 1, padding: '0.65rem', border: '2px solid #E2E8F0', borderRadius: 10,
  background: '#F8FAFC', color: '#475569', fontWeight: 600, fontSize: '0.9rem',
  cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'Sora, sans-serif',
};
const roleBtnActive = { border: '2px solid #16A34A', background: '#F0FDF4', color: '#15803D' };
const form_ = { display: 'flex', flexDirection: 'column', gap: '0.9rem' };
const sellerNote = {
  background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 10,
  padding: '0.75rem 1rem', fontSize: '0.82rem', color: '#166534',
};
const footer = { textAlign: 'center', fontSize: '0.88rem', color: '#64748B', marginTop: '1.5rem' };
const link = { color: '#16A34A', fontWeight: 700 };
