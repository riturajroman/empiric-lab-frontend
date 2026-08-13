"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  type AuthUser,
  clearAccessToken,
  getAccessToken,
  getMe,
  logout as logoutRequest,
  refreshSession,
} from "@/lib/auth-client";

type SiteAuthState = {
  user: AuthUser | null;
  loading: boolean;
  isLoggedIn: boolean;
  setUser: (user: AuthUser | null) => void;
  logout: () => Promise<void>;
  refresh: () => Promise<AuthUser | null>;
};

const SiteAuthContext = createContext<SiteAuthState | null>(null);

/**
 * Lightweight public-site auth (password login / signup from AuthModal).
 * Independent of UserAuthProvider / AdminAuthProvider so Header and claim flows work everywhere.
 */
export function SiteAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const existing = getAccessToken();
      if (existing) {
        try {
          const me = await getMe(existing);
          setUser(me);
          return me;
        } catch {
          /* fall through to refresh cookie */
        }
      }
      const data = await refreshSession();
      setUser(data.user);
      return data.user;
    } catch {
      clearAccessToken();
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await refresh();
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refresh]);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      clearAccessToken();
      setUser(null);
    }
  }, []);

  const value = useMemo<SiteAuthState>(
    () => ({
      user,
      loading,
      isLoggedIn: Boolean(user),
      setUser,
      logout,
      refresh,
    }),
    [user, loading, logout, refresh],
  );

  return <SiteAuthContext.Provider value={value}>{children}</SiteAuthContext.Provider>;
}

export function useSiteAuth() {
  const ctx = useContext(SiteAuthContext);
  if (!ctx) throw new Error("useSiteAuth must be used within SiteAuthProvider");
  return ctx;
}

/** Optional hook — returns null outside provider (e.g. admin-only trees). */
export function useOptionalSiteAuth() {
  return useContext(SiteAuthContext);
}
