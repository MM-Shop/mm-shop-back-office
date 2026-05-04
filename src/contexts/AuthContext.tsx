import { createContext, useCallback, useEffect, useState, type ReactNode } from 'react';
import { authApi } from '@/api/auth';
import { store } from '@/store';
import { apiSlice } from '@/store/api/apiSlice';
import type { AuthUser } from '@/types/auth';

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

function isTokenExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => {
    const stored = localStorage.getItem('mm_admin_token');
    if (stored && !isTokenExpired(stored)) return stored;
    localStorage.removeItem('mm_admin_token');
    localStorage.removeItem('mm_admin_user');
    return null;
  });

  const [user, setUser] = useState<AuthUser | null>(() => {
    const stored = localStorage.getItem('mm_admin_user');
    return stored ? JSON.parse(stored) : null;
  });

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('mm_admin_token');
    localStorage.removeItem('mm_admin_user');
    store.dispatch(apiSlice.util.resetApiState());
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const response = await authApi.login({ username, password });
    setToken(response.token);
    setUser(response.user);
    localStorage.setItem('mm_admin_token', response.token);
    localStorage.setItem('mm_admin_user', JSON.stringify(response.user));
  }, []);

  useEffect(() => {
    if (token && isTokenExpired(token)) {
      logout();
    }
  }, [token, logout]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
