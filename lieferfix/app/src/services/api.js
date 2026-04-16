import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// Change this to your backend IP when testing on a real device
// For Android Emulator use: http://10.0.2.2:3001
// For real device: http://YOUR_LOCAL_IP:3001
export const API_BASE = 'http://10.0.2.2:3001/api';

const api = axios.create({ baseURL: API_BASE, timeout: 15000 });

// Auth token injection
api.interceptors.request.use(async (config) => {
  try {
    const token = await SecureStore.getItemAsync('auth_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch {}
  return config;
});

// Response error handler
api.interceptors.response.use(
  r => r,
  err => {
    const msg = err.response?.data?.error || err.message || 'Netzwerkfehler';
    return Promise.reject(new Error(msg));
  }
);

// AUTH
export const authApi = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (email, password, name, phone) => api.post('/auth/register', { email, password, name, phone }),
  me: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  addAddress: (data) => api.post('/auth/addresses', data),
  deleteAddress: (id) => api.delete(`/auth/addresses/${id}`),
};

// RESTAURANTS
export const restaurantApi = {
  list: (params) => api.get('/restaurants', { params }),
  categories: () => api.get('/restaurants/categories'),
  get: (id) => api.get(`/restaurants/${id}`),
  toggleFavorite: (id) => api.post(`/restaurants/${id}/favorite`),
  favorites: () => api.get('/restaurants/user/favorites'),
  addReview: (id, data) => api.post(`/restaurants/${id}/reviews`, data),
};

// ORDERS
export const orderApi = {
  create: (data) => api.post('/orders', data),
  list: () => api.get('/orders'),
  get: (id) => api.get(`/orders/${id}`),
  cancel: (id) => api.post(`/orders/${id}/cancel`),
  createGroup: (data) => api.post('/orders/group/create', data),
  getGroup: (code) => api.get(`/orders/group/${code}`),
  joinGroup: (id, items) => api.post(`/orders/group/${id}/join`, { items }),
  checkoutGroup: (id) => api.post(`/orders/group/${id}/checkout`),
};

// RESERVATIONS
export const reservationApi = {
  availability: (restaurantId, date) => api.get(`/reservations/availability/${restaurantId}`, { params: { date } }),
  create: (data) => api.post('/reservations', data),
  list: () => api.get('/reservations'),
  cancel: (id) => api.delete(`/reservations/${id}`),
};

// LOYALTY
export const loyaltyApi = {
  summary: () => api.get('/loyalty/summary'),
  redeem: (reward_id) => api.post('/loyalty/redeem', { reward_id }),
  validateCoupon: (code, restaurant_id, subtotal) => api.post('/coupons/validate', { code, restaurant_id, subtotal }),
};

export default api;
