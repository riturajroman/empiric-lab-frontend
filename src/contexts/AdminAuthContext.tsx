"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  type AuthUser,
  type OtpRequestResult,
  clearAccessToken,
  getAccessToken,
  getMe,
  logout as logoutRequest,
  refreshSessionOnce,
  requestAdminOtp,
  resendAdminOtp,
  updateMe,
  verifyAdminOtp,
} from "@/lib/auth-client";

type AdminAuthState = {
  user: AuthUser | null;
  /** true while the initial silent-refresh (via the httpOnly cookie) is in flight. */
  loading: boolean;
  isAdmin: boolean;
  requestOtp: (input: { email: string }) => Promise<OtpRequestResult>;
  resendOtp: (input: { email: string }) => Promise<OtpRequestResult>;
  verifyOtp: (input: { email: string; code: string; name?: string }) => Promise<AuthUser>;
  refreshProfile: () => Promise<AuthUser | null>;
  updateProfile: (data: Partial<Pick<AuthUser, "name" | "phone" | "company" | "jobTitle" | "emailOptIn" | "avatarMediaId">>) => Promise<AuthUser>;
  logout: () => Promise<void>;
};

const AdminAuthContext = createContext<AdminAuthState | null>(null);

function isAdminRole(user: AuthUser | null | undefined) {
  return user?.role === "SUPER_ADMIN" || user?.role === "VIEW_ADMIN";
}

/** Access JWT TTL is ~15m — refresh a bit earlier while the admin tab stays open. */
const KEEPALIVE_MS = 10 * 60 * 1000;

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

  const handleRequestOtp = useCallback((input: { email: string }) => requestAdminOtp(input), []);
  const handleResendOtp = useCallback((input: { email: string }) => resendAdminOtp(input), []);

  const handleVerifyOtp = useCallback(async (input: { email: string; code: string; name?: string }) => {
    const data = await verifyAdminOtp(input);
    setUser(data.user);
    return data.user;
  }, []);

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
      requestOtp: handleRequestOtp,
      resendOtp: handleResendOtp,
      verifyOtp: handleVerifyOtp,
      refreshProfile,
      updateProfile: handleUpdateProfile,
      logout: handleLogout,
    }),
    [user, loading, handleRequestOtp, handleResendOtp, handleVerifyOtp, refreshProfile, handleUpdateProfile, handleLogout],
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used within AdminAuthProvider");
  return ctx;
}
