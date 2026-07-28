"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  type AuthUser,
  clearAccessToken,
  getAccessToken,
  logout as logoutRequest,
  refreshSession,
  requestOtp,
  verifyOtp,
} from "@/lib/auth-client";

type AdminAuthState = {
  user: AuthUser | null;
  /** true while the initial silent-refresh (via the httpOnly cookie) is in flight. */
  loading: boolean;
  isAdmin: boolean;
  requestOtp: (input: { name: string; email: string }) => Promise<void>;
  verifyOtp: (input: { email: string; code: string; name?: string }) => Promise<AuthUser>;
  logout: () => Promise<void>;
};

const AdminAuthContext = createContext<AdminAuthState | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function hydrate() {
      // A page reload loses in-memory state but the refresh-token cookie
      // (httpOnly, path=/api/v1/auth) survives — use it to silently resume
      // the admin session without forcing a fresh OTP login every time.
      try {
        const existing = getAccessToken();
        const data = existing ? null : await refreshSession().catch(() => null);
        if (cancelled) return;
        if (data) {
          setUser(data.user);
        } else if (existing) {
          // We have a token from an earlier verify in this tab session;
          // trust it until an API call proves otherwise (401 → redirected by caller).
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

  const handleRequestOtp = useCallback((input: { name: string; email: string }) => requestOtp(input).then(() => undefined), []);

  const handleVerifyOtp = useCallback(async (input: { email: string; code: string; name?: string }) => {
    const data = await verifyOtp(input);
    setUser(data.user);
    return data.user;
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
      verifyOtp: handleVerifyOtp,
      logout: handleLogout,
    }),
    [user, loading, handleRequestOtp, handleVerifyOtp, handleLogout],
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used within AdminAuthProvider");
  return ctx;
}
