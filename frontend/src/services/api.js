import axios from 'axios';

// Default production backend URL placeholder (can be overriden via VITE_API_BASE_URL or local storage)
export const DEFAULT_PRODUCTION_API_URL = 'https://climaxtwin-api.onrender.com/api';

export const getInitialBaseUrl = () => {
  const customUrl = localStorage.getItem('climatetwin_api_url');
  if (customUrl && customUrl.trim()) return customUrl.trim();
  if (window.CLIMAXTWIN_BACKEND_URL) return window.CLIMAXTWIN_BACKEND_URL;

  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }

  // In production builds or Capacitor mobile app, default to production URL
  const isMobileApp = typeof window !== 'undefined' && (
    window.Capacitor ||
    window.location?.protocol === 'capacitor:' ||
    window.location?.protocol === 'file:'
  );

  if (isMobileApp || import.meta.env.PROD) {
    return DEFAULT_PRODUCTION_API_URL;
  }

  // Fallback for local development
  return 'http://localhost:8000/api';
};

const api = axios.create({
  baseURL: getInitialBaseUrl(),
  timeout: 15000, // 15 second request timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token and sync baseURL
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('supabase_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  const currentConfiguredUrl = getInitialBaseUrl();
  if (currentConfiguredUrl) {
    config.baseURL = currentConfiguredUrl;
  }
  return config;
});

// Response interceptor with retry logic & user-friendly network error handling
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config || {};
    config._retryCount = config._retryCount || 0;

    // Retry safe GET requests up to 2 times on network failures or 503 service unavailable
    const isNetworkError = !error.response || error.code === 'ERR_NETWORK' || error.code === 'ECONNABORTED';
    const isServerError = error.response && (error.response.status === 502 || error.response.status === 503 || error.response.status === 504);

    if ((isNetworkError || isServerError) && config.method === 'get' && config._retryCount < 2) {
      config._retryCount += 1;
      const delay = config._retryCount * 1000;
      await new Promise((resolve) => setTimeout(resolve, delay));
      return api(config);
    }

    // Format error message for human presentation
    if (isNetworkError) {
      error.userFriendlyMessage = "Unable to connect to ClimaXTwin server. Please check your internet connection.";
    } else if (isServerError) {
      error.userFriendlyMessage = "ClimaXTwin server is temporarily unavailable. Please try again in a moment.";
    } else if (error.response?.data?.detail) {
      error.userFriendlyMessage = typeof error.response.data.detail === 'string'
        ? error.response.data.detail
        : JSON.stringify(error.response.data.detail);
    } else {
      error.userFriendlyMessage = error.message || "An unexpected network error occurred.";
    }

    return Promise.reject(error);
  }
);

export default api;

