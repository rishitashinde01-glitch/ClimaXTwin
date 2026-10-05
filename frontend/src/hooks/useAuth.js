import { useState, useEffect } from 'react';
import { useAuthContext } from '../context/AuthContext';

export const useAuth = () => {
  const { user, loading } = useAuthContext();
  const [session, setSession] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('supabase_access_token');
    if (token) {
      setSession({ access_token: token });
    } else {
      setSession(null);
    }
  }, [user]);

  return { user, session, loading };
};
