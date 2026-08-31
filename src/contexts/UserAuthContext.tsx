"use client";

/**
 * Learner auth: email + password login.
 * OTP only for signup / guest email verification and forgot-password.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  type AuthUser,
  changePassword as changePasswordRequest,
  clearAccessToken,
  getAccessToken,
  getMe,
  loginWithPassword,
  logout as logoutRequest,
  refreshSession,
  requestPasswordResetOtp,
  requestSignupOtp,
  resetPasswordWithOtp,
  verifySignupOtp,
} from "@/lib/auth-client";

type UserAuthState = {
  user: AuthUser | null;
  loading: boolean;
  isUser: boolean;
  login: (input: { email: string; password: string; force?: boolean }) => Promise<AuthUser>;
  requestSignupOtp: (input: { name: string; email: string; phone?: string }) => Promise<void>;
  verifySignup: (input: {
    email: string;
    code: string;
    name?: string;
    phone?: string;
    issueSession?: boolean;
    guestCheckout?: boolean;
    force?: boolean;
  }) => Promise<{ user: AuthUser | null; credentialsEmailed: boolean }>;
  requestPasswordReset: (email: string) => Promise<void>;
  resetPassword: (input: { email: string; code: string; newPassword: string }) => Promise<void>;
  changePassword: (input: { currentPassword: string; newPassword: string }) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<AuthUser | null>;
};

const UserAuthContext = createContext<UserAuthState | null>(null);

export function UserAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function hydrate() {
      try {
        const existing = getAccessToken();
        if (existing) {
          try {
            const me = await getMe(existing);
            if (!cancelled) setUser(me);
            return;
          } catch {
            /* fall through to refresh cookie */
          }
        }
        const refreshed = await refreshSession().catch(() => null);
        if (!cancelled && refreshed) setUser(refreshed.user);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    hydrate();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (input: { email: string; password: string; force?: boolean }) => {
    const data = await loginWithPassword(input);
    setUser(data.user);
    return data.user;
  }, []);

  const handleRequestSignupOtp = useCallback(
    (input: { name: string; email: string; phone?: string }) => requestSignupOtp(input).then(() => undefined),
    [],
  );

  const verifySignup = useCallback(
    async (input: { email: string; code: string; name?: string; phone?: string; issueSession?: boolean; guestCheckout?: boolean; force?: boolean }) => {
      const data = await verifySignupOtp(input);
      if (data.user) setUser(data.user);
      return { user: data.user, credentialsEmailed: data.credentialsEmailed };
    },
    [],
  );

  const requestPasswordReset = useCallback((email: string) => requestPasswordResetOtp({ email }).then(() => undefined), []);

  const resetPassword = useCallback(
    (input: { email: string; code: string; newPassword: string }) => resetPasswordWithOtp(input).then(() => undefined),
    [],
  );

  const changePassword = useCallback(
    (input: { currentPassword: string; newPassword: string }) => changePasswordRequest(input).then(() => undefined),
    [],
  );

  const handleLogout = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      clearAccessToken();
      setUser(null);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const token = getAccessToken();
    if (!token) return null;
    try {
      const me = await getMe(token);
      setUser(me);
      return me;
    } catch {
      return null;
    }
  }, []);

  const value = useMemo<UserAuthState>(
    () => ({
      user,
      loading,
      isUser: user?.role === "USER",
      login,
      requestSignupOtp: handleRequestSignupOtp,
      verifySignup,
      requestPasswordReset,
      resetPassword,
      changePassword,
      logout: handleLogout,
      refreshProfile,
    }),
    [
      user,
      loading,
      login,
      handleRequestSignupOtp,
      verifySignup,
      requestPasswordReset,
      resetPassword,
      changePassword,
      handleLogout,
      refreshProfile,
    ],
  );

  return <UserAuthContext.Provider value={value}>{children}</UserAuthContext.Provider>;
}

export function useUserAuth() {
  const ctx = useContext(UserAuthContext);
  if (!ctx) throw new Error("useUserAuth must be used within UserAuthProvider");
  return ctx;
}
