import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const TOKEN_STORAGE_KEY = 'todo_auth_token';
export const USER_STORAGE_KEY = 'todo_auth_user';

let onUnauthorizedCallback = null;

export function setUnauthorizedHandler(callback) {
  onUnauthorizedCallback = callback;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const isAuthEndpoint =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (status === 401 && !isAuthEndpoint && onUnauthorizedCallback) {
      onUnauthorizedCallback();
    }

    return Promise.reject(error);
  }
);

export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (Array.isArray(error.response?.data?.errors) && error.response.data.errors.length > 0) {
    return error.response.data.errors[0].message;
  }
  if (error.message === 'Network Error') {
    return 'Unable to connect to the server. Please verify the backend is running.';
  }
  return fallback;
}

export const authApi = {
  register: (payload) => api.post('/auth/register', payload).then((res) => res.data),
  login: (payload) => api.post('/auth/login', payload).then((res) => res.data),
};

export const profileApi = {
  getProfile: () => api.get('/profile').then((res) => res.data),
  updateProfile: (payload) => api.put('/profile', payload).then((res) => res.data),
  changePassword: (payload) => api.put('/profile/password', payload).then((res) => res.data),
};

export const tasksApi = {
  getTasks: (params = {}) => {
    const cleanParams = {};
    if (params.status) cleanParams.status = params.status;
    if (params.priority) cleanParams.priority = params.priority;
    if (params.search && params.search.trim()) cleanParams.search = params.search.trim();
    return api.get('/tasks', { params: cleanParams }).then((res) => res.data);
  },
  createTask: (payload) => api.post('/tasks', payload).then((res) => res.data),
  updateTask: (id, payload) => api.put(`/tasks/${id}`, payload).then((res) => res.data),
  deleteTask: (id) => api.delete(`/tasks/${id}`).then((res) => res.data),
  toggleTask: (id) => api.patch(`/tasks/${id}/toggle`).then((res) => res.data),
};

export default api;
