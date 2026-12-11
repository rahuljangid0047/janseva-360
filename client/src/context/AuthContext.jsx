import { createContext, useContext, useEffect, useState } from 'react';
import { api, getStoredToken, setStoredToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [systemStatus, setSystemStatus] = useState({ dbMode: 'checking', ok: true });

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const health = await api.health();
        if (active) setSystemStatus(health);
      } catch {
        if (active) setSystemStatus({ ok: false, dbMode: 'offline' });
      }

      const token = getStoredToken();
      if (!token) {
        if (active) setLoading(false);
        return;
      }

      try {
        const { user: profile } = await api.me();
        if (active) setUser(profile);
      } catch {
        setStoredToken('');
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  async function login(email, password, expectedRole) {
    const data = await api.login({ email, password, expectedRole });
    setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  }

  async function register(payload) {
    const data = await api.register(payload);
    setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  }

  function logout() {
    setStoredToken('');
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        systemStatus,
        login,
        register,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
