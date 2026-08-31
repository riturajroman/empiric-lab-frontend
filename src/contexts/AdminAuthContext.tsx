"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  type AuthUser,
  type OtpRequestResult,
  changePassword as changePasswordRequest,
  clearAccessToken,
  getAccessToken,
  getMe,
  loginAdminWithPassword,
  logout as logoutRequest,
  refreshSessionOnce,
  requestAdminSetupOtp,
  requestPasswordResetOtp,
  resendAdminSetupOtp,
  resendPasswordResetOtp,
  resetPasswordWithOtp,
  updateMe,
  verifyAdminSetupOtp,
} from "@/lib/auth-client";

type AdminAuthState = {
  user: AuthUser | null;
  /** true while the initial silent-refresh (via the httpOnly cookie) is in flight. */
  loading: boolean;
  isAdmin: boolean;
  login: (input: { email: string; password: string; force?: boolean }) => Promise<AuthUser>;
  requestSetupOtp: (input: { email: string }) => Promise<OtpRequestResult>;
  resendSetupOtp: (input: { email: string }) => Promise<OtpRequestResult>;
  verifySetupOtp: (input: { email: string; code: string }) => Promise<{ verified: boolean; credentialsEmailed: boolean; email: string }>;
  requestPasswordReset: (email: string) => Promise<OtpRequestResult>;
  resendPasswordReset: (email: string) => Promise<OtpRequestResult>;
  resetPassword: (input: { email: string; code: string; newPassword: string }) => Promise<void>;
  changePassword: (input: { currentPassword: string; newPassword: string }) => Promise<void>;
  refreshProfile: () => Promise<AuthUser | null>;
  updateProfile: (data: Partial<Pick<AuthUser, "name" | "phone" | "company" | "jobTitle" | "emailOptIn" | "avatarMediaId">>) => Promise<AuthUser>;
  logout: () => Promise<void>;
};

const AdminAuthContext = createContext<AdminAuthState | null>(null);

function isAdminRole(user: AuthUser | null | undefined) {
  return user?.role === "SUPER_ADMIN" || user?.role === "VIEW_ADMIN";
}

/** Access JWT TTL is ~2h — refresh periodically while the admin tab stays open. */
const KEEPALIVE_MS = 20 * 60 * 1000;

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function hydrate() {
      try {
        const existing = getAccessToken();
        if (existing) {
          // Prefer a still-valid access token — don't revoke the refresh session unless needed.
          const me = await getMe(existing).catch(() => null);
          if (!cancelled && me && isAdminRole(me)) {
            setUser(me);
            return;
          }
        }
        const refreshed = await refreshSessionOnce().catch(() => null);
        if (!cancelled && refreshed?.user && isAdminRole(refreshed.user as AuthUser)) {
          setUser(refreshed.user as AuthUser);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    hydrate();
    return () => {
      cancelled = true;
    };
  }, []);

  // Keep the session alive during long CMS edits (e.g. 20+ FAQ TipTap fields).
  useEffect(() => {
    if (!user) return;

    async function keepalive() {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      try {
        const data = await refreshSessionOnce();
        setUser(data.user as AuthUser);
      } catch {
        // Leave user in place — API 401 retry / next action will surface auth failure.
      }
    }

    const id = window.setInterval(keepalive, KEEPALIVE_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") void keepalive();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [user]);

  const handleLogin = useCallback(async (input: { email: string; password: string; force?: boolean }) => {
    const data = await loginAdminWithPassword(input);
    setUser(data.user);
    return data.user;
  }, []);

  const handleRequestSetupOtp = useCallback((input: { email: string }) => requestAdminSetupOtp(input), []);
  const handleResendSetupOtp = useCallback((input: { email: string }) => resendAdminSetupOtp(input), []);
  const handleVerifySetupOtp = useCallback(
    (input: { email: string; code: string }) => verifyAdminSetupOtp(input),
    [],
  );
  const handleRequestPasswordReset = useCallback((email: string) => requestPasswordResetOtp({ email }), []);
  const handleResendPasswordReset = useCallback((email: string) => resendPasswordResetOtp({ email }), []);
  const handleResetPassword = useCallback(async (input: { email: string; code: string; newPassword: string }) => {
    await resetPasswordWithOtp(input);
  }, []);

  const handleChangePassword = useCallback(
    async (input: { currentPassword: string; newPassword: string }) => {
      await changePasswordRequest(input);
      setUser((prev) => (prev ? { ...prev, mustChangePassword: false } : prev));
    },
    [],
  );

  const refreshProfile = useCallback(async () => {
    const profile = await getMe().catch(() => null);
    if (profile) setUser(profile);
    return profile;
  }, []);

  const handleUpdateProfile = useCallback(async (data: Partial<Pick<AuthUser, "name" | "phone" | "company" | "jobTitle" | "emailOptIn" | "avatarMediaId">>) => {
    const updated = await updateMe(data);
    setUser(updated);
    return updated;
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      clearAccessToken();
      setUser(null);
    }
  }, []);

  const value = useMemo<AdminAuthState>(
    () => ({
      user,
      loading,
      isAdmin: isAdminRole(user),
      login: handleLogin,
      requestSetupOtp: handleRequestSetupOtp,
      resendSetupOtp: handleResendSetupOtp,
      verifySetupOtp: handleVerifySetupOtp,
      requestPasswordReset: handleRequestPasswordReset,
      resendPasswordReset: handleResendPasswordReset,
      resetPassword: handleResetPassword,
      changePassword: handleChangePassword,
      refreshProfile,
      updateProfile: handleUpdateProfile,
      logout: handleLogout,
    }),
    [user, loading, handleLogin, handleRequestSetupOtp, handleResendSetupOtp, handleVerifySetupOtp, handleRequestPasswordReset, handleResendPasswordReset, handleResetPassword, handleChangePassword, refreshProfile, handleUpdateProfile, handleLogout],
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used within AdminAuthProvider");
  return ctx;
}
