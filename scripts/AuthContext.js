// src/context/AuthContext.js  (add to Expo project)
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI, saveToken, getToken, deleteToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true); // True during initial token check

  // ── On app start: restore session from SecureStore ────────────────────────
  useEffect(() => {
    (async () => {
      try {
        const token = await getToken();
        if (token) {
          const res = await authAPI.me();
          setUser(res.user);
        }
      } catch {
        // Token invalid/expired — clear it
        await deleteToken();
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ── Register ─────────────────────────────────────────────────────────────
  const register = useCallback(async (name, email, password) => {
    const res = await authAPI.register(name, email, password);
    await saveToken(res.token);
    setUser(res.user);
    return res;
  }, []);

  // ── Login ────────────────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    const res = await authAPI.login(email, password);
    await saveToken(res.token);
    setUser(res.user);
    return res;
  }, []);

  // ── Logout ───────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    await deleteToken();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
