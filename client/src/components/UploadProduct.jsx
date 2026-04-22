import { useState } from 'react';
import toast from 'react-hot-toast';
import { productAPI } from '../services/api';
import { getApiError } from '../utils/helpers';
import { CATEGORIES } from '../utils/constants';

export default function UploadProduct({ onSuccess, onCancel }) {
  const [form, setForm] = useState({
    title: '', description: '', price: '', category: 'ebook',
  });
  const [file, setFile] = useState(null);
  const [cover, setCover] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return toast.error('Please upload your digital product file.');
    if (!form.title || !form.price) return toast.error('Title and price are required.');
    if (isNaN(form.price) || Number(form.price) <= 0)
      return toast.error('Enter a valid price greater than 0.');

    const data = new FormData();
    data.append('title', form.title);
    data.append('description', form.description);
    data.append('price', form.price);
    data.append('category', form.category);
    data.append('file', file);
    if (cover) data.append('cover', cover);

    setLoading(true);
    try {
      const res = await productAPI.create(data);
      toast.success('Product uploaded! 🎉');
      if (onSuccess) onSuccess(res.data.product);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={wrap}>
      <div style={header}>
        <h2 style={title}>Upload New Product</h2>
        <button onClick={onCancel} style={cancelBtn}>✕</button>
      </div>

      <form onSubmit={handleSubmit} style={formStyle}>
        <div className="form-group">
          <label className="form-label">Product Title *</label>
          <input
            className="form-input"
            name="title"
            placeholder="e.g. Complete Business Plan Template"
            value={form.title}
            onChange={handleChange}
            maxLength={120}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea
            className="form-input"
            name="description"
            placeholder="Tell buyers what they'll get…"
            value={form.description}
            onChange={handleChange}
            rows={3}
            maxLength={1000}
            style={{ resize: 'vertical' }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div className="form-group">
            <label className="form-label">Price (TZS) *</label>
            <input
              className="form-input"
              name="price"
              type="number"
              placeholder="5000"
              value={form.price}
              onChange={handleChange}
              min={1}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              className="form-select"
              name="category"
              value={form.category}
              onChange={handleChange}
            >
              {CATEGORIES.map(c => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Product file upload */}
        <div className="form-group">
          <label className="form-label">Product File * (PDF, ZIP, MP4, etc.)</label>
          <label style={fileLabel}>
            <input
              type="file"
              style={{ display: 'none' }}
              onChange={e => setFile(e.target.files[0])}
              accept=".pdf,.zip,.epub,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.mp4,.mp3,.txt"
            />
            <span style={fileIcon}>📁</span>
            <span style={fileName}>
              {file ? file.name : 'Click to choose file'}
            </span>
          </label>
        </div>

        {/* Cover image upload */}
        <div className="form-group">
          <label className="form-label">Cover Image (optional)</label>
          <label style={fileLabel}>
            <input
              type="file"
              style={{ display: 'none' }}
              onChange={e => setCover(e.target.files[0])}
              accept="image/*"
            />
            <span style={fileIcon}>🖼️</span>
            <span style={fileName}>
              {cover ? cover.name : 'Click to choose image'}
            </span>
          </label>
        </div>

        <div style={noteBox}>
          💡 Buyers will receive a secure download link immediately after payment.
          Max file size: 50MB.
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            type="button"
            onClick={onCancel}
            style={cancelBtnFull}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={loading}
          >
            {loading ? 'Uploading…' : '🚀 Upload & Publish'}
          </button>
        </div>
      </form>
    </div>
  );
}

const wrap = {
  background: '#fff',
  borderRadius: 16,
  border: '1px solid #E2E8F0',
  overflow: 'hidden',
  boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
};
const header = {
  padding: '1.25rem 1.5rem',
  background: '#0F172A',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
};
const title = { color: '#fff', fontSize: '1.05rem', fontWeight: 700 };
const cancelBtn = {
  background: 'none', border: 'none', color: '#94A3B8',
  fontSize: '1.1rem', cursor: 'pointer',
};
const formStyle = {
  padding: '1.5rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '1rem',
};
const fileLabel = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
  padding: '0.85rem 1rem',
  border: '2px dashed #CBD5E1',
  borderRadius: 12,
  cursor: 'pointer',
  background: '#F8FAFC',
  transition: 'border-color 0.2s',
};
const fileIcon = { fontSize: '1.3rem' };
const fileName = { fontSize: '0.88rem', color: '#475569', fontWeight: 500 };
const noteBox = {
  background: '#FFFBEB',
  border: '1px solid #FDE68A',
  borderRadius: 10,
  padding: '0.75rem 1rem',
  fontSize: '0.82rem',
  color: '#92400E',
  lineHeight: 1.5,
};
const cancelBtnFull = {
  flex: 1, padding: '0.8rem', border: '2px solid #E2E8F0',
  borderRadius: 12, background: 'none', color: '#475569',
  fontWeight: 600, cursor: 'pointer', fontFamily: 'Sora, sans-serif',
};
