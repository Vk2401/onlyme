'use client';
import { createContext, useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import { TOKEN_KEY, USER_KEY } from '@/config/constants';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    const savedUser = localStorage.getItem(USER_KEY);
    if (token && savedUser) {
      try { setUser(JSON.parse(savedUser)); } catch { localStorage.removeItem(USER_KEY); }
    }
    setLoading(false);
  }, []);

  const signin = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/signin.php', { email, password });
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    setUser(data.user);
    return data;
  }, []);

  const signup = useCallback(async (name, email, password) => {
    const { data } = await api.post('/auth/signup.php', { name, email, password });
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    setUser(data.user);
    return data;
  }, []);

  const signout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, signin, signup, signout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}
