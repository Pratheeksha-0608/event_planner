import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import * as api from '../services/occasionApi';

export const AuthContext = createContext(null);

const TOKEN_KEY = 'event-planner-auth-token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // Stateless JWT logout is local: the server has no session to revoke.
    } finally {
      clearSession();
    }
  }, [clearSession]);

  useEffect(() => {
    api.setAuthUnauthorizedHandler(clearSession);
  }, [clearSession]);

  useEffect(() => {
    let active = true;
    const restoreSession = async () => {
      const token = getStoredToken();
      if (!token) {
        if (active) setLoading(false);
        return;
      }
      try {
        const result = await api.fetchCurrentUser();
        if (active) setUser(result.user);
      } catch {
        if (active) clearSession();
      } finally {
        if (active) setLoading(false);
      }
    };
    restoreSession();
    return () => { active = false; };
  }, [clearSession]);

  const login = useCallback(async (credentials) => {
    const result = await api.login(credentials);
    localStorage.setItem(TOKEN_KEY, result.token);
    setUser(result.user);
    return result.user;
  }, []);

  const register = useCallback(async (details) => {
    const result = await api.register(details);
    localStorage.setItem(TOKEN_KEY, result.token);
    setUser(result.user);
    return result.user;
  }, []);

  const value = useMemo(() => ({
    user,
    isAuthenticated: Boolean(user),
    loading,
    login,
    register,
    logout,
  }), [user, loading, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
