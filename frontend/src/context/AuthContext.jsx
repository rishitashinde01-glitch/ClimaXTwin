import React, { createContext, useContext, useEffect, useState } from 'react';
import authService from '../services/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = async () => {
    const token = localStorage.getItem('supabase_access_token');
    if (token) {
      try {
        const currentUser = await authService.getCurrentUser();
        setUser(currentUser);
      } catch (e) {
        setUser(null);
      }
    } else {
      setUser(null);
    }
    setLoading(false);
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (e) {
      // Continue cleanup regardless of network errors
    } finally {
      setUser(null);
      localStorage.removeItem('supabase_access_token');
      localStorage.removeItem('climatetwin_user');
    }
  };

  useEffect(() => {
    checkAuth();

    const interval = setInterval(() => {
      const currentToken = localStorage.getItem('supabase_access_token');
      if (!currentToken && user) {
        setUser(null);
      } else if (currentToken && !user) {
        authService.getCurrentUser().then(u => { if (u) setUser(u); });
      }
    }, 1500);

    return () => clearInterval(interval);
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, setUser, loading, refreshAuth: checkAuth, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => useContext(AuthContext);
