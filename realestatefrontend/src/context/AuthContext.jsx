import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getMeApi, loginApi, registerApi, logoutApi } from '../api/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(async () => {
    const token = localStorage.getItem('re_token');
    if (!token) { setLoading(false); return; }
    try {
      const { data } = await getMeApi();
      setUser(data.data);
    } catch {
      localStorage.removeItem('re_token');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchMe(); }, [fetchMe]);

  const login = async (email, password) => {
    const { data } = await loginApi({ email, password });
    localStorage.setItem('re_token', data.token);
    setUser(data.data);
    return data.data;
  };

  const register = async (fields) => {
    const { data } = await registerApi(fields);
    localStorage.setItem('re_token', data.token);
    setUser(data.data);
    return data.data;
  };

  const logout = async () => {
    try { await logoutApi(); } catch { /* ignore */ }
    localStorage.removeItem('re_token');
    setUser(null);
  };

  const refreshUser = fetchMe;

  const isAdmin = user?.role === 'admin';
  const isAgent = user?.role === 'agent';
  const isBuyer = user?.role === 'buyer';

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser, isAdmin, isAgent, isBuyer }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
