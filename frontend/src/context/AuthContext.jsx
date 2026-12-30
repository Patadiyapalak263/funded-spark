import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const TOKEN_STORAGE_KEY = 'funded_spark_token';
const USER_STORAGE_KEY = 'funded_spark_user';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  });
  const [isVerifying, setIsVerifying] = useState(Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));

  const persistSession = useCallback((nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser);
    if (nextToken && nextUser) {
      localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  }, []);

  const logout = useCallback(() => {
    persistSession(null, null);
  }, [persistSession]);

  const refreshProfile = useCallback(async () => {
    if (!token) {
      setIsVerifying(false);
      return null;
    }

    setIsVerifying(true);
    try {
      const response = await api.getMe(token);
      persistSession(token, response.user);
      return response.user;
    } catch {
      persistSession(null, null);
      return null;
    } finally {
      setIsVerifying(false);
    }
  }, [token, persistSession]);

  useEffect(() => {
    if (token) {
      refreshProfile();
    } else {
      setIsVerifying(false);
    }
  }, [token, refreshProfile]);

  const login = useCallback(
    async (credentials) => {
      const response = await api.login(credentials);
      persistSession(response.token, response.user);
      return response;
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload) => {
      const response = await api.register(payload);
      persistSession(response.token, response.user);
      return response;
    },
    [persistSession]
  );

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: Boolean(token && user),
        isVerifying,
        login,
        register,
        logout,
        refreshProfile,
        persistSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}
