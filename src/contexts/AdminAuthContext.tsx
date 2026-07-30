"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  type AuthUser,
  type OtpRequestResult,
  clearAccessToken,
  getAccessToken,
  getMe,
  logout as logoutRequest,
  refreshSession,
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

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function hydrate() {
      try {
        const existing = getAccessToken();
        const data = existing ? null : await refreshSession().catch(() => null);
        if (cancelled) return;
        if (data) {
          setUser(data.user);
        } else if (existing) {
          const refreshed = await refreshSession().catch(() => null);
          if (!cancelled && refreshed) setUser(refreshed.user);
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
      isAdmin: user?.role === "SUPER_ADMIN" || user?.role === "VIEW_ADMIN",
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
