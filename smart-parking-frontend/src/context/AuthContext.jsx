import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import * as authService from "@/services/authService";
import { saveUserProfile } from "@/utils/authProfiles";
import { STORAGE_KEYS } from "@/utils/constants";
import { getItem, setItem, removeItem, getJson, setJson } from "@/utils/storage";
import { normalizeRole } from "@/utils/roleUtils";

export const AuthContext = createContext(null);

function decodeJwtPayload(token) {
  try {
    const base64 = token.split(".")[1];
    if (!base64) return null;
    const json = atob(base64.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function isTokenExpired(token) {
  const payload = decodeJwtPayload(token);
  if (!payload?.exp) return true;
  return Date.now() >= payload.exp * 1000;
}

function getEmailFromToken(token) {
  const payload = decodeJwtPayload(token);
  return payload?.sub ?? payload?.email ?? null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const persistSession = useCallback((nextToken, nextUser) => {
    const normalizedUser = {
      ...nextUser,
      role: normalizeRole(nextUser?.role),
    };
    setToken(nextToken);
    setUser(normalizedUser);
    setItem(STORAGE_KEYS.TOKEN, nextToken);
    setJson(STORAGE_KEYS.USER, normalizedUser);
    saveUserProfile(normalizedUser);
  }, []);

  const clearSession = useCallback(() => {
    setToken(null);
    setUser(null);
    removeItem(STORAGE_KEYS.TOKEN);
    removeItem(STORAGE_KEYS.USER);
  }, []);

  useEffect(() => {
    const storedToken = getItem(STORAGE_KEYS.TOKEN);
    const storedUser = getJson(STORAGE_KEYS.USER);

    if (!storedToken || isTokenExpired(storedToken)) {
      clearSession();
      setIsLoading(false);
      return;
    }

    if (!storedUser) {
      clearSession();
      setIsLoading(false);
      return;
    }

    const email = getEmailFromToken(storedToken);
    const sessionUser = {
      ...storedUser,
      email: storedUser.email ?? email,
      role: normalizeRole(storedUser.role),
    };

    setToken(storedToken);
    setUser(sessionUser);
    setJson(STORAGE_KEYS.USER, sessionUser);
    setIsLoading(false);
  }, [clearSession]);

  const login = useCallback(
    async (credentials) => {
      const result = await authService.login(credentials);
      const payload = decodeJwtPayload(result.token);
      const role = normalizeRole(payload?.role ?? result.user?.role);
      const user = { ...result.user, role };
      persistSession(result.token, user);
      return { ...result, user };
    },
    [persistSession]
  );

  const register = useCallback(async (payload) => {
    const result = await authService.register(payload);
    saveUserProfile(result.user);
    return result;
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const isAuthenticated = Boolean(token && user);
  const isAdmin = normalizeRole(user?.role) === "ADMIN";
  const isUser = normalizeRole(user?.role) === "USER";

  const value = useMemo(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated,
      isAdmin,
      isUser,
      login,
      register,
      logout,
    }),
    [
      user,
      token,
      isLoading,
      isAuthenticated,
      isAdmin,
      isUser,
      login,
      register,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
