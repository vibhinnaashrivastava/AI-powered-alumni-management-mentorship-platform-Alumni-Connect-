import { useCallback, useEffect, useMemo, useState } from "react";
import authService from "../services/authService";
import { TOKEN_KEY, USER_KEY } from "../services/api";
import { AuthContext } from "./auth";

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(readStoredUser);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const persistSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      clearSession();
      return;
    }
    try {
      const currentUser = await authService.getCurrentUser();
      if (!currentUser) {
        clearSession();
        return;
      }
      localStorage.setItem(USER_KEY, JSON.stringify(currentUser));
      setUser(currentUser);
    } catch {
      clearSession();
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    if (token) {
      refreshUser();
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
    };
    window.addEventListener("alumniconnect:unauthorized", handleUnauthorized);
    return () =>
      window.removeEventListener(
        "alumniconnect:unauthorized",
        handleUnauthorized
      );
  }, [clearSession]);

  const login = useCallback(
    async (credentials) => {
      const response = await authService.login(credentials);
      persistSession(response.token, response.user);
      return response;
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload) => {
      const response = await authService.register(payload);
      persistSession(response.token, response.user);
      return response;
    },
    [persistSession]
  );

  const logout = useCallback(async () => {
    await authService.logout();
    clearSession();
  }, [clearSession]);

  const updateUser = useCallback((patch) => {
    setUser((previous) => {
      const merged = { ...previous, ...patch };
      localStorage.setItem(USER_KEY, JSON.stringify(merged));
      return merged;
    });
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      logout,
      updateUser,
      clearSession,
    }),
    [user, token, loading, login, register, logout, updateUser, clearSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
