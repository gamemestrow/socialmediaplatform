import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'social_auth_token';

const baseURL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');

// Callback registered by AuthContext so a 401 response can cleanly log out
// without creating circular module imports between Axios and React context.
let unauthorizedHandler = null;

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

const apiClient = axios.create({
  baseURL,
  timeout: 20000,
});

// Attach the stored JWT to every outgoing request when available.
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Auto-logout on expired/invalid tokens (skipping login/signup/password checks
// where 401 simply means wrong credentials).
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || '';
    const isCredentialCheck =
      url.includes('/auth/login') ||
      url.includes('/auth/signup') ||
      url.includes('/auth/password');

    if (status === 401 && !isCredentialCheck && typeof unauthorizedHandler === 'function') {
      const hadToken = Boolean(localStorage.getItem(TOKEN_STORAGE_KEY));
      if (hadToken) {
        unauthorizedHandler();
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
