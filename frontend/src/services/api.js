import axios from 'axios';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const supabaseFunctionUrl = supabaseUrl ? `${supabaseUrl}/functions/v1/climatetwin-api` : '';
const configuredApiUrl = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const configuredProductionApiUrl = configuredApiUrl.includes('/functions/v1/climatetwin-api')
  ? configuredApiUrl
  : '';
export const DEFAULT_PRODUCTION_API_URL = configuredProductionApiUrl || supabaseFunctionUrl;

export const getInitialBaseUrl = () => {
  const customUrl = localStorage.getItem('climatetwin_api_url');
  if (customUrl && customUrl.trim() && customUrl.includes('/functions/v1/climatetwin-api')) {
    const trimmed = customUrl.trim();
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      return trimmed;
    }
  }

  if (configuredApiUrl && (configuredProductionApiUrl || !import.meta.env.PROD)) {
    return configuredApiUrl;
  }

  // In production builds or Capacitor mobile app, use the Supabase Edge Function.
  const isMobileApp = typeof window !== 'undefined' && (
    window.Capacitor ||
    window.location?.protocol === 'capacitor:' ||
    window.location?.protocol === 'file:'
  );

  if (isMobileApp || import.meta.env.PROD) {
    return supabaseFunctionUrl;
  }

  // Fallback for local development
  return 'http://localhost:8000/api';
};

const api = axios.create({
  baseURL: getInitialBaseUrl(),
  timeout: 45000,
  headers: {
    'Content-Type': 'application/json',
    ...(import.meta.env.VITE_SUPABASE_ANON_KEY
      ? { apikey: import.meta.env.VITE_SUPABASE_ANON_KEY }
      : {}),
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

    const isTimeout = error.code === 'ECONNABORTED';
    const isNetworkError = !error.response || error.code === 'ERR_NETWORK';
    const isServerError = error.response && (error.response.status === 502 || error.response.status === 503 || error.response.status === 504);

    // Retry safe GET requests up to 2 times on network failures or 503 service unavailable
    if ((isNetworkError || isServerError || isTimeout) && config.method === 'get' && config._retryCount < 2) {
      config._retryCount += 1;
      const delay = config._retryCount * 1500;
      await new Promise((resolve) => setTimeout(resolve, delay));
      return api(config);
    }

    // Handle 401 Unauthorized for expired or invalid tokens on authenticated routes
    if (error.response && error.response.status === 401) {
      const reqUrl = config.url || '';
      // Do not auto-redirect on login or register endpoints (they return 401 for invalid credentials)
      if (!reqUrl.includes('/auth/login') && !reqUrl.includes('/auth/register')) {
        localStorage.removeItem('supabase_access_token');
        localStorage.removeItem('climatetwin_user');
        if (typeof window !== 'undefined') {
          const currentPath = window.location.pathname;
          if (!currentPath.includes('/login') && !currentPath.includes('/register') && currentPath !== '/') {
            window.location.href = '/login?expired=1';
          }
        }
      }
    }

    // Format error message for human presentation without masking server responses
    if (isTimeout) {
      error.userFriendlyMessage = "ClimaXTwin is taking longer to respond. Please try again in a moment.";
    } else if (isNetworkError) {
      error.userFriendlyMessage = "Unable to connect to ClimaXTwin server. Please check your internet connection or server connection settings.";
    } else if (isServerError) {
      error.userFriendlyMessage = "ClimaXTwin server is temporarily unavailable. Please try again in a moment.";
    } else if (error.response?.data?.detail) {
      const detail = error.response.data.detail;
      if (typeof detail === 'string') {
        error.userFriendlyMessage = detail;
      } else if (Array.isArray(detail)) {
        error.userFriendlyMessage = detail.map(d => d.msg || d.detail).join('; ');
      } else {
        error.userFriendlyMessage = JSON.stringify(detail);
      }
    } else {
      error.userFriendlyMessage = error.message || "An unexpected network error occurred.";
    }

    return Promise.reject(error);
  }
);

export default api;
