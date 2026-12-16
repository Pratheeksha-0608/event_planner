import axios from 'axios';

// VITE_API_URL is read at build time from .env (local) or Netlify settings (production)
const client = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || 'http://localhost:8080'}/api`,
  timeout: 15000,
});

const TOKEN_KEY = 'event-planner-auth-token';
let authUnauthorizedHandler = null;

export const setAuthUnauthorizedHandler = (handler) => {
  authUnauthorizedHandler = handler;
};

client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && authUnauthorizedHandler) {
      authUnauthorizedHandler();
    }
    return Promise.reject(error);
  }
);

// Backend envelope: { success, message, data }  ->  we only want `data`
const unwrap = (response) => response.data.data;

export const fetchOccasions = () => client.get('/events').then(unwrap);
export const fetchOccasion = (id) => client.get(`/events/${id}`).then(unwrap);
export const createOccasion = (payload) => client.post('/events', payload).then(unwrap);
export const updateOccasion = (id, payload) => client.put(`/events/${id}`, payload).then(unwrap);
export const deleteOccasion = (id) => client.delete(`/events/${id}`).then(unwrap);
export const register = (payload) => client.post('/auth/register', payload).then(unwrap);
export const login = (payload) => client.post('/auth/login', payload).then(unwrap);
export const fetchCurrentUser = () => client.get('/auth/me').then(unwrap);
export const logout = () => client.post('/auth/logout').then(unwrap);
// Turns any Axios failure into a sentence a user can act on
export function getErrorMessage(error) {
  if (error.response?.status === 429) {
    const secs = error.response.data?.retryAfterSeconds;
    const base = error.response.data?.message || 'Too many requests.';
    if (!secs) return base;
    return `${base} (retry in ${secs >= 90 ? `${Math.ceil(secs / 60)} min` : `${secs}s`})`;
  }
  if (error.response?.data?.message) return error.response.data.message;
  if (error.code === 'ERR_NETWORK' || error.code === 'ECONNABORTED') {
    return 'Cannot reach the server. Check that the backend is running and VITE_API_URL is correct.';
  }
  return error.message || 'Something went wrong';
}

// Field-level messages from the backend validator, e.g. { endTime: "End time must be..." }
export const getFieldErrors = (error) => error.response?.data?.errors || {};
