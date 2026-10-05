import React, { createContext, useContext, useEffect, useState } from 'react';
import authService from '../services/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = async () => {
    const token = localStorage.getItem('supabase_access_token');
    if (token) {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
    } else {
      setUser(null);
    }
    setLoading(false);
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
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, loading, refreshAuth: checkAuth }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => useContext(AuthContext);
