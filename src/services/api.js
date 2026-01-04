import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle 401 errors (unauthorized)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (username, password) => api.post('/api/auth/login', { username, password }),
};

// Common API
export const commonAPI = {
  getBases: () => api.get('/api/common/bases'),
  getEquipmentTypes: () => api.get('/api/common/equipment-types'),
};

// Dashboard API
export const dashboardAPI = {
  getMetrics: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.base_id) params.append('base_id', filters.base_id);
    if (filters.equipment_type_id) params.append('equipment_type_id', filters.equipment_type_id);
    if (filters.start_date) params.append('start_date', filters.start_date);
    if (filters.end_date) params.append('end_date', filters.end_date);
    return api.get(`/api/dashboard/metrics?${params.toString()}`);
  },
};

// Purchases API
export const purchasesAPI = {
  create: (data) => api.post('/api/purchases', data),
  getAll: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.base_id) params.append('base_id', filters.base_id);
    if (filters.equipment_type_id) params.append('equipment_type_id', filters.equipment_type_id);
    if (filters.start_date) params.append('start_date', filters.start_date);
    if (filters.end_date) params.append('end_date', filters.end_date);
    return api.get(`/api/purchases?${params.toString()}`);
  },
};

// Transfers API
export const transfersAPI = {
  create: (data) => api.post('/api/transfers', data),
  getAll: () => api.get('/api/transfers'),
};

// Assignments API
export const assignmentsAPI = {
  create: (data) => api.post('/api/assignments', data),
  getAll: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.base_id) params.append('base_id', filters.base_id);
    return api.get(`/api/assignments?${params.toString()}`);
  },
};

export default api;

