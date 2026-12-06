import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('fairsplit_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('fairsplit_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get('/auth/profile')
      .then((res) => {
        setUser(res.data.user);
        localStorage.setItem('fairsplit_user', JSON.stringify(res.data.user));
      })
      .catch(() => {
        localStorage.removeItem('fairsplit_token');
        localStorage.removeItem('fairsplit_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const saveSession = (token, userData) => {
    localStorage.setItem('fairsplit_token', token);
    localStorage.setItem('fairsplit_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('fairsplit_token');
    localStorage.removeItem('fairsplit_user');
    setUser(null);
  };

  const refreshProfile = async () => {
    const res = await api.get('/auth/profile');
    setUser(res.data.user);
    localStorage.setItem('fairsplit_user', JSON.stringify(res.data.user));
    return res.data;
  };

  return (
    <AuthContext.Provider value={{ user, loading, saveSession, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
