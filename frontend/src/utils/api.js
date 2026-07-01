import axios from 'axios';

// API URL priority:
// 1. REACT_APP_API_URL env var (for Docker/production)
// 2. Window.location.origin (for same-origin deployment like Docker)
// 3. Default fallback for local development
const API_BASE = process.env.REACT_APP_API_URL || 
  (window.location.hostname !== 'localhost' ? window.location.origin : 'http://localhost:8000');

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = 'Bearer ' + token;
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
