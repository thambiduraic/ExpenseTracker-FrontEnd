import { createContext, useContext, useState, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('fa_user')); } catch { return null; }
  });
  const [token, setToken] = useState(() => localStorage.getItem('fa_token'));

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    const { user: u, token: t } = data.data;
    localStorage.setItem('fa_token', t);
    localStorage.setItem('fa_user', JSON.stringify(u));
    setUser(u);
    setToken(t);
    return u;
  }, []);

  const register = useCallback(async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    const { user: u, token: t } = data.data;
    localStorage.setItem('fa_token', t);
    localStorage.setItem('fa_user', JSON.stringify(u));
    setUser(u);
    setToken(t);
    return u;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('fa_token');
    localStorage.removeItem('fa_user');
    setUser(null);
    setToken(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const { data } = await api.get('/auth/me');
    const u = data.data.user;
    localStorage.setItem('fa_user', JSON.stringify(u));
    setUser(u);
    return u;
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
