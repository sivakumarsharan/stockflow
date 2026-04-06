import axios from 'axios';

// ── Base URL ──────────────────────────────────────────────────
// Laravel used port 8000. Node/Express uses port 5000.
// The /api prefix is still the same.
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// ── Image URL helper ──────────────────────────────────────────
// Use this wherever you need to display a product image.
// e.g.  <img src={getImageUrl(product.image)} />
export const getImageUrl = (imagePath: string | null | undefined): string => {
  if (!imagePath) return '';
  // If it's already a full URL, return as-is
  if (imagePath.startsWith('http')) return imagePath;
  return `http://localhost:5000/${imagePath}`;
};

// ── Request interceptor ───────────────────────────────────────
// Attach JWT token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Response interceptor ──────────────────────────────────────
// Handle 401 globally — redirect to login if token is expired
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
