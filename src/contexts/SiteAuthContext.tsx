"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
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
  subscribeAccessToken,
} from "@/lib/auth-client";

type SiteAuthState = {
  user: AuthUser | null;
  loading: boolean;
  isLoggedIn: boolean;
  setUser: (user: AuthUser | null) => void;
  logout: () => Promise<void>;
  refresh: () => Promise<AuthUser | null>;
  /** Resolve the current session before opening a login modal. */
  ensureUser: () => Promise<AuthUser | null>;
};

const SiteAuthContext = createContext<SiteAuthState | null>(null);

/**
 * Lightweight public-site auth (password login / signup from AuthModal).
 * Independent of UserAuthProvider / AdminAuthProvider so Header and claim flows work everywhere.
 */
export function SiteAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const userRef = useRef<AuthUser | null>(null);
  const sessionGen = useRef(0);
  const hydratePromiseRef = useRef<Promise<AuthUser | null> | null>(null);

  const commitUser = useCallback((next: AuthUser | null) => {
    userRef.current = next;
    setUserState(next);
  }, []);

  const setUser = useCallback(
    (next: AuthUser | null) => {
      sessionGen.current += 1;
      commitUser(next);
    },
    [commitUser],
  );

  const refresh = useCallback(async () => {
    const gen = sessionGen.current;
    try {
      const existing = getAccessToken();
      if (existing) {
        try {
          const me = await getMe(existing);
          if (gen !== sessionGen.current) return userRef.current;
          commitUser(me);
          return me;
        } catch {
          /* fall through to refresh cookie */
        }
      }
      const data = await refreshSession();
      if (gen !== sessionGen.current) return userRef.current;
      commitUser(data.user);
      return data.user;
    } catch {
      if (gen !== sessionGen.current) return userRef.current;
      const tokenNow = getAccessToken();
      if (tokenNow) {
        try {
          const me = await getMe(tokenNow);
          if (gen !== sessionGen.current) return userRef.current;
          commitUser(me);
          return me;
        } catch {
          /* token present but invalid */
        }
      }
      if (gen !== sessionGen.current) return userRef.current;
      if (userRef.current) return userRef.current;
      clearAccessToken();
      commitUser(null);
      return null;
    }
  }, [commitUser]);

  const ensureUser = useCallback(async () => {
    if (userRef.current) return userRef.current;
    if (hydratePromiseRef.current) {
      await hydratePromiseRef.current;
      if (userRef.current) return userRef.current;
    }
    if (getAccessToken()) return refresh();
    return null;
  }, [refresh]);

  useEffect(() => {
    let cancelled = false;
    const gen = sessionGen.current;
    const promise = (async () => {
      try {
        const existing = getAccessToken();
        if (existing) {
          try {
            const me = await getMe(existing);
            if (!cancelled && gen === sessionGen.current) commitUser(me);
            return userRef.current;
          } catch {
            /* fall through to refresh cookie */
          }
        }
        const data = await refreshSession().catch(() => null);
        if (cancelled || gen !== sessionGen.current) return userRef.current;
        if (data?.user) {
          commitUser(data.user);
        } else if (!getAccessToken() && !userRef.current) {
          commitUser(null);
        }
        return userRef.current;
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    hydratePromiseRef.current = promise;
    return () => {
      cancelled = true;
    };
  }, [commitUser]);

  useEffect(() => {
    return subscribeAccessToken(() => {
      sessionGen.current += 1;
      const gen = sessionGen.current;
      const token = getAccessToken();
      if (!token) {
        commitUser(null);
        return;
      }
      void getMe(token)
        .then((me) => {
          if (gen === sessionGen.current) commitUser(me);
        })
        .catch(() => {
          /* Keep any user already committed (e.g. AuthModal login). */
        });
    });
  }, [commitUser]);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      clearAccessToken();
      setUser(null);
    }
  }, [setUser]);

  const value = useMemo<SiteAuthState>(
    () => ({
      user,
      loading,
      isLoggedIn: Boolean(user),
      setUser,
      logout,
      refresh,
      ensureUser,
    }),
    [user, loading, setUser, logout, refresh, ensureUser],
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
