'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '@/services/services';
import { getToken, setToken } from '@/services/apiClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem('ra_user');
      const token = getToken();
      if (raw && token) {
        setUser(JSON.parse(raw));
      } else {
        setUser(null);
        window.sessionStorage.removeItem('ra_user');
      }
    } catch {
      // Ignore sessionStorage parsing errors
    } finally {
      setReady(true);
    }
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await authService.login(credentials);
    const token = data?.token || data?.data?.token || data?.access_token;
    const userData = data?.user || data?.data?.user || data?.data;
    if (!token) {
      throw new Error('Respon login tidak menyertakan token autentikasi valid.');
    }
    setToken(token);
    setUser(userData);
    try {
      window.sessionStorage.setItem('ra_user', JSON.stringify(userData));
    } catch {}
    return userData;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {}
    setToken(null);
    setUser(null);
    try {
      window.sessionStorage.removeItem('ra_user');
    } catch {}
  }, []);

  const value = useMemo(
    () => ({
      user,
      ready,
      token: getToken(),
      login,
      logout,
      isAuthed: Boolean(user && getToken()),
    }),
    [user, ready, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
