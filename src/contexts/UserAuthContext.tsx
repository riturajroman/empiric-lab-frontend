"use client";

/**
 * Auth context for the User Dashboard (plan Section 7E) — mirrors
 * `AdminAuthContext.tsx` exactly (same Email OTP flow, same shared
 * `el_access_token` + httpOnly refresh cookie), but gates on `role === "USER"`
 * instead of an admin role. Deliberately a separate context/provider (rather
 * than one shared context for both areas) so `/admin/**` and
 * `/user-dashboard/**` stay independent surfaces per the plan's "an admin
 * hitting /user-dashboard is a separate concern from /admin access" note.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  type AuthUser,
  clearAccessToken,
  getAccessToken,
  getMe,
  logout as logoutRequest,
  refreshSession,
  requestOtp,
  verifyOtp,
} from "@/lib/auth-client";

type UserAuthState = {
  user: AuthUser | null;
  /** true while the initial silent-refresh (via the httpOnly cookie) is in flight. */
  loading: boolean;
  isUser: boolean;
  requestOtp: (input: { name: string; email: string }) => Promise<void>;
  verifyOtp: (input: { email: string; code: string; name?: string }) => Promise<AuthUser>;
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
      requestOtp: handleRequestOtp,
      verifyOtp: handleVerifyOtp,
      logout: handleLogout,
      refreshProfile,
    }),
    [user, loading, handleRequestOtp, handleVerifyOtp, handleLogout, refreshProfile],
  );

  return <UserAuthContext.Provider value={value}>{children}</UserAuthContext.Provider>;
}

export function useUserAuth() {
  const ctx = useContext(UserAuthContext);
  if (!ctx) throw new Error("useUserAuth must be used within UserAuthProvider");
  return ctx;
}
