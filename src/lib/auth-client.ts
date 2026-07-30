import { apiPost, apiGet, apiPatch, apiDelete } from "@/lib/api";

const ACCESS_TOKEN_KEY = "el_access_token";

export type AuthUser = {
  id: string;
  name: string | null;
  email: string;
  role: "SUPER_ADMIN" | "VIEW_ADMIN" | "USER";
  phone?: string | null;
  company?: string | null;
  jobTitle?: string | null;
  emailOptIn?: boolean;
  avatarMediaId?: string | null;
  avatarUrl?: string | null;
  createdAt?: string;
};

export type OtpRequestResult = {
  email: string;
  expiresInMinutes: number;
  resendCooldownSeconds: number;
};

/** POST /api/v1/auth/otp/request */
export function requestOtp(input: { name?: string; email: string }) {
  return apiPost<OtpRequestResult>("/auth/otp/request", input);
}

/** POST /api/v1/auth/otp/resend */
export function resendOtp(input: { email: string }) {
  return apiPost<OtpRequestResult>("/auth/otp/resend", input);
}

/** POST /api/v1/auth/admin/otp/request — admin must exist before OTP is sent. */
export function requestAdminOtp(input: { email: string }) {
  return apiPost<OtpRequestResult>("/auth/admin/otp/request", input);
}

/** POST /api/v1/auth/admin/otp/resend */
export function resendAdminOtp(input: { email: string }) {
  return apiPost<OtpRequestResult>("/auth/admin/otp/resend", input);
}

/** POST /api/v1/auth/otp/verify — also sets the httpOnly refresh-token cookie via Set-Cookie. */
export async function verifyOtp(input: { email: string; code: string; name?: string }) {
  const data = await apiPost<{ accessToken: string; user: AuthUser }>("/auth/otp/verify", input);
  setAccessToken(data.accessToken);
  return data;
}

/** POST /api/v1/auth/admin/otp/verify */
export async function verifyAdminOtp(input: { email: string; code: string; name?: string }) {
  const data = await apiPost<{ accessToken: string; user: AuthUser }>("/auth/admin/otp/verify", input);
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
export function getMe(accessToken?: string) {
  return apiGet<AuthUser>("/auth/me", accessToken ?? getAccessToken() ?? undefined);
}

/** PATCH /api/v1/auth/me */
export function updateMe(
  data: Partial<Pick<AuthUser, "name" | "phone" | "company" | "jobTitle" | "emailOptIn" | "avatarMediaId">>,
) {
  return apiPatch<AuthUser>("/auth/me", data, getAccessToken() ?? undefined);
}

/** DELETE /api/v1/auth/me — Super Admin only when another Super Admin exists. */
export function deleteMe() {
  return apiDelete<{ deleted: boolean; id: string; soft?: boolean }>("/auth/me", getAccessToken() ?? undefined);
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
