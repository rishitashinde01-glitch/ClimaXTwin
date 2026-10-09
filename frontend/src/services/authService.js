import api from './api';

export const authService = {
  async register(email, password, fullName) {
    const response = await api.post('/auth/register', {
      email: email ? email.trim().toLowerCase() : '',
      password,
      full_name: fullName ? fullName.trim() : null
    });
    if (response.data?.access_token) {
      localStorage.setItem('supabase_access_token', response.data.access_token);
      if (response.data.user) {
        localStorage.setItem('climatetwin_user', JSON.stringify(response.data.user));
      }
    }
    return response.data;
  },

  async login(email, password) {
    const response = await api.post('/auth/login', {
      email: email ? email.trim().toLowerCase() : '',
      password
    });
    if (response.data?.access_token) {
      localStorage.setItem('supabase_access_token', response.data.access_token);
      if (response.data.user) {
        localStorage.setItem('climatetwin_user', JSON.stringify(response.data.user));
      }
    }
    return response.data;
  },

  async logout() {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      // Continue cleanup even if server request fails
    } finally {
      localStorage.removeItem('supabase_access_token');
      localStorage.removeItem('climatetwin_user');
    }
    return true;
  },

  async getCurrentUser() {
    const token = localStorage.getItem('supabase_access_token');
    if (!token) return null;
    try {
      const response = await api.get('/auth/me');
      if (response.data) {
        localStorage.setItem('climatetwin_user', JSON.stringify(response.data));
      }
      return response.data;
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('supabase_access_token');
        localStorage.removeItem('climatetwin_user');
        return null;
      }
      // If server is offline or waking up, fall back to cached user if available
      const cached = localStorage.getItem('climatetwin_user');
      if (cached) {
        try { return JSON.parse(cached); } catch(e) {}
      }
      return null;
    }
  }
};

export default authService;
