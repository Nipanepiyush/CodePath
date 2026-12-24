import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:5000/api';

const TOKEN_KEY = 'codepath_token';
let memoryAuthToken = '';
let memoryCsrfToken = '';

export function setAuthToken(token) {
  memoryAuthToken = token || '';
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getAuthToken() {
  if (memoryAuthToken) return memoryAuthToken;
  try {
    const stored = localStorage.getItem(TOKEN_KEY);
    if (stored) {
      memoryAuthToken = stored;
      return stored;
    }
  } catch {
    // Ignore storage errors
  }
  return '';
}

export function setCsrfToken(token) {
  memoryCsrfToken = token || '';
  try {
    if (token) sessionStorage.setItem('codepath_csrf', token);
    else sessionStorage.removeItem('codepath_csrf');
  } catch {
    // Ignore storage errors
  }
}

function getCookie(name) {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? decodeURIComponent(match[2]) : null;
}

function getCsrfToken() {
  if (memoryCsrfToken) return memoryCsrfToken;
  try {
    const stored = sessionStorage.getItem('codepath_csrf');
    if (stored) return stored;
  } catch {
    // Ignore storage errors
  }
  return getCookie('codepath_csrf');
}

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const method = (config.method || 'get').toLowerCase();
  if (['post', 'put', 'patch', 'delete'].includes(method)) {
    const csrf = getCsrfToken();
    if (csrf) {
      config.headers['X-CSRF-Token'] = csrf;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    if (
      error.response?.status === 401 &&
      !url.includes('/auth/login') &&
      !url.includes('/auth/register')
    ) {
      setAuthToken('');
    }
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected network error occurred.';
    return Promise.reject(new Error(message));
  }
);

export default api;
