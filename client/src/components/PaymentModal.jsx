import { useState } from 'react';
import toast from 'react-hot-toast';
import { paymentAPI, orderAPI } from '../services/api';
import { formatTZS, getApiError } from '../utils/helpers';
import { PAYMENT_METHODS } from '../utils/constants';

export default function PaymentModal({ product, onClose, onSuccess }) {
  const [method, setMethod] = useState('mpesa');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('form'); // 'form' | 'processing' | 'success'
  const [downloadToken, setDownloadToken] = useState(null);

  const handlePay = async (e) => {
    e.preventDefault();
    if (!phone) return toast.error('Please enter your phone number.');
    if (!/^(255|0)[67]\d{8}$/.test(phone.replace(/\s/g, '')))
      return toast.error('Enter a valid Tanzanian phone number. E.g. 0712345678');

    setLoading(true);
    setStep('processing');
    try {
      const fn = method === 'mpesa' ? paymentAPI.mpesa : paymentAPI.airtel;
      const res = await fn({ productId: product._id, phone });
      setDownloadToken(res.data.downloadToken);
      setStep('success');
      toast.success('Payment confirmed! 🎉');
      if (onSuccess) onSuccess(res.data.downloadToken);
    } catch (err) {
      toast.error(getApiError(err));
      setStep('form');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={modal}>
        {/* Header */}
        <div style={header}>
          <div>
            <div style={headerLabel}>Complete Purchase</div>
            <div style={headerTitle}>{product.title}</div>
          </div>
          <button onClick={onClose} style={closeBtn}>✕</button>
        </div>

        {/* Amount */}
        <div style={amountBox}>
          <span style={amountLabel}>Total</span>
          <span style={amountValue}>{formatTZS(product.price)}</span>
        </div>

        {step === 'success' ? (
          <div style={successBox}>
            <div style={successIcon}>✅</div>
            <h3 style={successTitle}>Malipo Yalipita!</h3>
            <p style={successSub}>Your payment was successful. Download your product below.</p>
            <a
              href={orderAPI.getDownloadUrl(downloadToken)}
              style={{ ...btn, ...btnGreen, textDecoration: 'none', textAlign: 'center' }}
              target="_blank"
              rel="noreferrer"
            >
              ⬇️ Download Now
            </a>
            <button onClick={onClose} style={{ ...btn, ...btnOutline, marginTop: '0.5rem' }}>
              Close
            </button>
          </div>
        ) : step === 'processing' ? (
          <div style={processingBox}>
            <div style={{ ...successIcon }}>📱</div>
            <p style={successTitle}>Processing...</p>
            <p style={successSub}>
              {method === 'mpesa'
                ? 'Check your phone for the M-Pesa STK push prompt.'
                : 'Waiting for Airtel Money confirmation.'}
            </p>
            <div className="spinner" style={{ margin: '1rem auto' }} />
          </div>
        ) : (
          <form onSubmit={handlePay} style={form}>
            {/* Payment method selector */}
            <div style={methodRow}>
              {PAYMENT_METHODS.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => setMethod(m.value)}
                  style={{
                    ...methodBtn,
                    ...(method === m.value ? methodBtnActive : {}),
                  }}
                >
                  <span style={{ fontSize: '1.4rem' }}>{m.icon}</span>
                  <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{m.label}</span>
                </button>
              ))}
            </div>

            <div className="form-group">
              <label className="form-label">
                {method === 'mpesa' ? 'M-Pesa' : 'Airtel Money'} Phone Number
              </label>
              <input
                className="form-input"
                type="tel"
                placeholder="0712 345 678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                maxLength={13}
                required
              />
              <span style={hint}>Format: 0712345678 or 255712345678</span>
            </div>

            <div style={secureNote}>
              🔒 Secure payment — powered by {method === 'mpesa' ? 'Safaricom M-Pesa' : 'Airtel Money'}
            </div>

            <button type="submit" style={{ ...btn, ...btnGreen }} disabled={loading}>
              {loading ? 'Processing…' : `Pay ${formatTZS(product.price)}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────────
const overlay = {
  position: 'fixed', inset: 0,
  background: 'rgba(15,23,42,0.7)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  zIndex: 999, padding: '1rem',
  backdropFilter: 'blur(4px)',
};
const modal = {
  background: '#fff', borderRadius: 20, width: '100%', maxWidth: 420,
  boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
  overflow: 'hidden', animation: 'slideUp 0.25s ease',
};
const header = {
  background: '#0F172A', padding: '1.25rem 1.5rem',
  display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
};
const headerLabel = { color: '#94A3B8', fontSize: '0.78rem', marginBottom: 2 };
const headerTitle = { color: '#fff', fontWeight: 700, fontSize: '1rem', lineHeight: 1.3 };
const closeBtn = {
  background: 'none', border: 'none', color: '#94A3B8',
  fontSize: '1.1rem', cursor: 'pointer', marginTop: -2,
};
const amountBox = {
  background: '#F0FDF4', padding: '0.85rem 1.5rem',
  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
  borderBottom: '1px solid #DCFCE7',
};
const amountLabel = { color: '#16A34A', fontWeight: 600, fontSize: '0.85rem' };
const amountValue = { color: '#15803D', fontWeight: 800, fontSize: '1.2rem' };
const form = { padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' };
const methodRow = { display: 'flex', gap: '0.75rem' };
const methodBtn = {
  flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
  padding: '0.75rem', border: '2px solid #E2E8F0', borderRadius: 12,
  background: '#F8FAFC', cursor: 'pointer', transition: 'all 0.15s',
};
const methodBtnActive = { border: '2px solid #16A34A', background: '#F0FDF4' };
const hint = { fontSize: '0.78rem', color: '#94A3B8' };
const secureNote = {
  fontSize: '0.8rem', color: '#64748B', background: '#F8FAFC',
  padding: '0.6rem 0.9rem', borderRadius: 8, textAlign: 'center',
};
const btn = {
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  gap: '0.4rem', padding: '0.85rem', borderRadius: 12,
  fontSize: '1rem', fontWeight: 700, cursor: 'pointer', border: 'none',
  width: '100%', transition: 'all 0.15s', fontFamily: 'Sora, sans-serif',
};
const btnGreen = { background: '#16A34A', color: '#fff' };
const btnOutline = { background: 'none', border: '2px solid #E2E8F0', color: '#475569' };
const successBox = {
  padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column',
  alignItems: 'center', gap: '0.75rem', textAlign: 'center',
};
const processingBox = {
  padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column',
  alignItems: 'center', gap: '0.5rem', textAlign: 'center',
};
const successIcon = { fontSize: '3rem' };
const successTitle = { fontWeight: 700, fontSize: '1.1rem', color: '#0F172A' };
const successSub = { color: '#64748B', fontSize: '0.88rem', lineHeight: 1.5 };
