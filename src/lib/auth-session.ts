/**
 * Access-token storage + single-flight refresh.
 * Kept separate from `auth-client` so `api.ts` can retry 401s without circular imports.
 */

import { getApiBaseUrl } from "@/lib/api-url";

const ACCESS_TOKEN_KEY = "el_access_token";
const ACCESS_TOKEN_EVENT = "el-access-token";

function notifyAccessTokenChange() {
  if (typeof window !== "undefined")
    window.dispatchEvent(new Event(ACCESS_TOKEN_EVENT));
}

export function setAccessToken(token: string) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
    notifyAccessTokenChange();
  }
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function clearAccessToken() {
  if (typeof window === "undefined") return;
  const had = window.localStorage.getItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  if (had) notifyAccessTokenChange();
}

/** Same-tab token writes (login/logout) plus other-tab `storage` updates. */
export function subscribeAccessToken(onChange: () => void) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === ACCESS_TOKEN_KEY || event.key === null) onChange();
  };
  window.addEventListener(ACCESS_TOKEN_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(ACCESS_TOKEN_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

type RefreshResult = {
  accessToken: string;
  user: {
    id: string;
    name: string | null;
    email: string;
    role: "SUPER_ADMIN" | "VIEW_ADMIN" | "USER";
    [key: string]: unknown;
  };
};

let refreshInFlight: Promise<RefreshResult> | null = null;
let lastRefreshAt = 0;

/** Access JWT is ~2h — refresh when the admin has been active for a while. */
const TOUCH_REFRESH_AFTER_MS = 15 * 60 * 1000;

/**
 * Rotate the refresh cookie → new access token.
 * Concurrent callers share one in-flight request (avoids refresh-token reuse revocation).
 */
export function refreshSessionOnce(): Promise<RefreshResult> {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      const baseUrl = getApiBaseUrl();
      const res = await fetch(`${baseUrl}/auth/refresh`, {
        method: "POST",
        credentials: "include",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
      });
      const json = (await res.json().catch(() => null)) as
        | { success: true; data: RefreshResult }
        | { success: false; error?: { code?: string; message?: string } }
        | null;
      if (!res.ok || !json || json.success === false) {
        const errorObj = json && "error" in json ? json.error : null;
        const message =
          errorObj?.message || "Invalid or expired session";
        if (errorObj?.code === "CONCURRENT_SESSION_TERMINATED") {
          clearAccessToken();
          if (typeof window !== "undefined") {
            window.dispatchEvent(
              new CustomEvent("el-concurrent-session-terminated", {
                detail: errorObj,
              }),
            );
          }
        }
        throw new Error(message);
      }
      setAccessToken(json.data.accessToken);
      lastRefreshAt = Date.now();
      return json.data;
    })().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

/**
 * Call from admin UI activity (typing/clicks). Refreshes at most once per ~15 minutes
 * so long edits never hit an expired access token.
 */
export function touchAdminSession(): void {
  if (typeof window === "undefined") return;
  if (!getAccessToken()) return;
  if (Date.now() - lastRefreshAt < TOUCH_REFRESH_AFTER_MS) return;
  void refreshSessionOnce().catch(() => null);
}

/** Prefer calling before large Save actions. */
export async function ensureAdminSession(): Promise<void> {
  await refreshSessionOnce().catch(() => null);
}
