import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
});

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sokofy_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally — redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('sokofy_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ── Auth API ──────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

// ── Products API ──────────────────────────────────────────────────────────────
export const productAPI = {
  getAll: (params) => api.get('/products', { params }),
  getOne: (id) => api.get(`/products/${id}`),
  create: (formData) =>
    api.post('/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
  getMine: () => api.get('/products/seller/mine'),
};

// ── Payment API ───────────────────────────────────────────────────────────────
export const paymentAPI = {
  mpesa: (data) => api.post('/payment/mpesa', data),
  airtel: (data) => api.post('/payment/airtel', data),
  verify: (orderId) => api.get(`/payment/verify/${orderId}`),
};

// ── Orders API ────────────────────────────────────────────────────────────────
export const orderAPI = {
  getMyOrders: () => api.get('/orders'),
  getSellerSales: () => api.get('/orders/seller/sales'),
  getOne: (id) => api.get(`/orders/${id}`),
  getDownloadUrl: (token) => `${BASE_URL.replace('/api', '')}/api/orders/download/${token}`,
};

// ── Dashboard API ─────────────────────────────────────────────────────────────
export const dashboardAPI = {
  get: () => api.get('/user/dashboard'),
};

export default api;
