"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";
import { useQuery, useAction, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

type UserRole = "client" | "admin";

interface AuthUser {
  _id: Id<"users">;
  email: string;
  fullName: string;
  phone: string;
  address: string;
  role: UserRole;
  createdAt: number;
}

interface AuthContextType {
  user: AuthUser | null | undefined;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  sessionToken: string | null;
}

interface RegisterData {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  address: string;
}

const SESSION_TOKEN_KEY = "djb_session_token";

function setCookie(name: string, value: string, days = 7) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/`;
}

function deleteCookie(name: string) {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load session token from localStorage on mount and sync to cookie
  useEffect(() => {
    const stored = localStorage.getItem(SESSION_TOKEN_KEY);
    if (stored) {
      setSessionToken(stored);
      setCookie(SESSION_TOKEN_KEY, stored);
    }
    setIsInitialized(true);
  }, []);

  // Query current user based on session token
  const user = useQuery(
    api.users.getCurrentUser,
    isInitialized ? { sessionToken: sessionToken ?? undefined } : "skip"
  );

  const loginAction = useAction(api.users.login);
  const registerAction = useAction(api.users.register);
  const clearSessionMutation = useMutation(api.users.clearSession);

  const login = useCallback(
    async (email: string, password: string) => {
      const result = await loginAction({ email, password });
      localStorage.setItem(SESSION_TOKEN_KEY, result.sessionToken);
      setCookie(SESSION_TOKEN_KEY, result.sessionToken);
      setSessionToken(result.sessionToken);
    },
    [loginAction]
  );

  const register = useCallback(
    async (data: RegisterData) => {
      const result = await registerAction(data);
      localStorage.setItem(SESSION_TOKEN_KEY, result.sessionToken);
      setCookie(SESSION_TOKEN_KEY, result.sessionToken);
      setSessionToken(result.sessionToken);
    },
    [registerAction]
  );

  const logout = useCallback(async () => {
    if (sessionToken) {
      await clearSessionMutation({ sessionToken });
    }
    localStorage.removeItem(SESSION_TOKEN_KEY);
    deleteCookie(SESSION_TOKEN_KEY);
    setSessionToken(null);
  }, [sessionToken, clearSessionMutation]);

  const isLoading = !isInitialized || user === undefined;
  const isAuthenticated = !!user;
  const isAdmin = user?.role === "admin";

  const value = useMemo(
    () => ({
      user: isInitialized ? user : undefined,
      isLoading,
      isAuthenticated,
      isAdmin,
      login,
      register,
      logout,
      sessionToken,
    }),
    [user, isLoading, isAuthenticated, isAdmin, login, register, logout, sessionToken, isInitialized]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
