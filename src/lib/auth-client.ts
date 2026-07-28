import { apiPost, apiGet } from "@/lib/api";

const ACCESS_TOKEN_KEY = "el_access_token";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "VIEW_ADMIN" | "USER";
};

/** POST /api/v1/auth/otp/request */
export function requestOtp(input: { name: string; email: string }) {
  return apiPost<{ message?: string }>("/auth/otp/request", input);
}

/** POST /api/v1/auth/otp/resend */
export function resendOtp(input: { email: string }) {
  return apiPost<{ message?: string }>("/auth/otp/resend", input);
}

/** POST /api/v1/auth/otp/verify — also sets the httpOnly refresh-token cookie via Set-Cookie. */
export async function verifyOtp(input: { email: string; code: string; name?: string }) {
  const data = await apiPost<{ accessToken: string; user: AuthUser }>("/auth/otp/verify", input);
  setAccessToken(data.accessToken);
  return data;
}

/** POST /api/v1/auth/refresh — uses the httpOnly cookie, returns a fresh access token. */
export async function refreshSession() {
  const data = await apiPost<{ accessToken: string; user: AuthUser }>("/auth/refresh");
  setAccessToken(data.accessToken);
  return data;
}

/** POST /api/v1/auth/logout */
export async function logout() {
  await apiPost<{ loggedOut: boolean }>("/auth/logout");
  clearAccessToken();
}

/** GET /api/v1/auth/me */
export function getMe(accessToken: string) {
  return apiGet<AuthUser>("/auth/me", accessToken);
}

export function setAccessToken(token: string) {
  if (typeof window !== "undefined") window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function clearAccessToken() {
  if (typeof window !== "undefined") window.localStorage.removeItem(ACCESS_TOKEN_KEY);
}
