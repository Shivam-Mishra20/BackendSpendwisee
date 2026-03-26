// ─────────────────────────────────────────────────────────────────────────────
// COPY TO: src/context/AuthContext.js  in your Expo project
// Wrap your root component with <AuthProvider>
// ─────────────────────────────────────────────────────────────────────────────
import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI, saveToken, getToken, deleteToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true); // Checking stored token on startup

  // ── Restore session on app launch ─────────────────────────────────────────
  useEffect(() => {
    (async () => {
      try {
        const token = await getToken();
        if (token) {
          const res = await authAPI.me(); // Verify token is still valid
          setUser(res.user);
        }
      } catch {
        await deleteToken(); // Token expired or invalid — force re-login
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const register = async (name, email, password) => {
    const res = await authAPI.register(name, email, password);
    await saveToken(res.token);
    setUser(res.user);
  };

  const login = async (email, password) => {
    const res = await authAPI.login(email, password);
    await saveToken(res.token);
    setUser(res.user);
  };

  const logout = async () => {
    await deleteToken();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
};
