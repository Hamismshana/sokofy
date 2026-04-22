export const APP_URL = import.meta.env.VITE_APP_URL || 'http://localhost:5173';
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const CATEGORIES = [
  { value: 'ebook', label: '📚 eBook' },
  { value: 'course', label: '🎓 Course' },
  { value: 'template', label: '📋 Template' },
  { value: 'software', label: '💻 Software' },
  { value: 'music', label: '🎵 Music' },
  { value: 'video', label: '🎬 Video' },
  { value: 'other', label: '📦 Other' },
];

export const PAYMENT_METHODS = [
  { value: 'mpesa', label: 'M-Pesa', icon: '📱' },
  { value: 'airtel', label: 'Airtel Money', icon: '📲' },
];
