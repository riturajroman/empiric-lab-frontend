import { apiPost, apiGet, apiPatch, apiDelete, ApiRequestError } from "@/lib/api";
import {
  clearAccessToken,
  getAccessToken,
  refreshSessionOnce,
  setAccessToken,
  subscribeAccessToken,
} from "@/lib/auth-session";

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
  emailVerifiedAt?: string | null;
  mustChangePassword?: boolean;
  isDefaultAdmin?: boolean;
  createdAt?: string;
};

export type OtpRequestResult = {
  email: string;
  expiresInMinutes: number;
  resendCooldownSeconds: number;
};

export type SignupVerifyResult = {
  created: boolean;
  credentialsEmailed: boolean;
  email: string;
  accessToken: string | null;
  user: AuthUser | null;
};

export { clearAccessToken, getAccessToken, setAccessToken, refreshSessionOnce, subscribeAccessToken };

export const EXISTING_ACCOUNT_LOGIN_MESSAGE = "An account already exists for this email. Please log in.";

export function isExistingAccountError(err: unknown): err is ApiRequestError {
  return err instanceof ApiRequestError && err.code === "CONFLICT";
}

export function isActiveSessionConflictError(err: unknown): err is ApiRequestError {
  return err instanceof ApiRequestError && err.code === "ACTIVE_SESSION_EXISTS";
}

export function isConcurrentSessionTerminatedError(err: unknown): err is ApiRequestError {
  return err instanceof ApiRequestError && err.code === "CONCURRENT_SESSION_TERMINATED";
}

export type ActiveSessionConflictInfo = {
  activeSessionId?: string;
  ip?: string;
  userAgent?: string;
  loggedInAt?: string;
};

export function parseActiveSessionConflictDetails(err: unknown): ActiveSessionConflictInfo | null {
  if (!isActiveSessionConflictError(err) || !err.details) return null;
  const result: ActiveSessionConflictInfo = {};
  for (const d of err.details) {
    if (d.field === "activeSessionId") result.activeSessionId = d.issue;
    if (d.field === "ip") result.ip = d.issue;
    if (d.field === "userAgent") result.userAgent = d.issue;
    if (d.field === "loggedInAt") result.loggedInAt = d.issue;
  }
  return result;
}

export async function loginWithPassword(input: { email: string; password: string; force?: boolean }) {
  const data = await apiPost<{ accessToken: string; user: AuthUser }>("/auth/login", input);
  setAccessToken(data.accessToken);
  return data;
}

export async function loginAdminWithPassword(input: { email: string; password: string; force?: boolean }) {
  const data = await apiPost<{ accessToken: string; user: AuthUser }>("/auth/admin/login", input);
  setAccessToken(data.accessToken);
  return data;
}

export function requestSignupOtp(input: { name?: string; email: string; phone?: string }) {
  return apiPost<OtpRequestResult>("/auth/signup/request-otp", input);
}

export async function initiateCheckoutAuth(input: { name?: string; email: string; phone?: string }) {
  const data = await apiPost<{
    exists: boolean;
    requiresOtp: boolean;
    accessToken?: string | null;
    user?: AuthUser | null;
    message?: string;
  }>("/auth/checkout/initiate", input);
  if (data.accessToken) setAccessToken(data.accessToken);
  return data;
}

export function resendSignupOtp(input: { email: string }) {
  return apiPost<OtpRequestResult>("/auth/signup/resend", input);
}

export async function verifySignupOtp(input: {
  email: string;
  code: string;
  name?: string;
  phone?: string;
  issueSession?: boolean;
  guestCheckout?: boolean;
  force?: boolean;
}) {
  const data = await apiPost<SignupVerifyResult>("/auth/signup/verify", input);
  if (data.accessToken) setAccessToken(data.accessToken);
  return data;
}

export function requestPasswordResetOtp(input: { email: string }) {
  return apiPost<OtpRequestResult>("/auth/forgot/request-otp", input);
}

export function resendPasswordResetOtp(input: { email: string }) {
  return apiPost<OtpRequestResult>("/auth/forgot/resend", input);
}

export function resetPasswordWithOtp(input: { email: string; code: string; newPassword: string }) {
  return apiPost<{ reset: boolean; email: string }>("/auth/forgot/reset", input);
}

export function changePassword(input: { currentPassword: string; newPassword: string }) {
  return apiPost<{ updated: boolean }>("/auth/password", input, getAccessToken() ?? undefined);
}

/** POST /api/v1/auth/admin/otp/request — admin must exist before OTP is sent. */
export function requestAdminOtp(input: { email: string }) {
  return apiPost<OtpRequestResult>("/auth/admin/otp/request", input);
}

/** POST /api/v1/auth/admin/otp/resend */
export function resendAdminOtp(input: { email: string }) {
  return apiPost<OtpRequestResult>("/auth/admin/otp/resend", input);
}

/** POST /api/v1/auth/admin/otp/verify */
export async function verifyAdminOtp(input: { email: string; code: string; name?: string }) {
  const data = await apiPost<{ accessToken: string; user: AuthUser }>("/auth/admin/otp/verify", input);
  setAccessToken(data.accessToken);
  return data;
}

export function requestAdminSetupOtp(input: { email: string }) {
  return apiPost<OtpRequestResult>("/auth/admin/setup/request-otp", input);
}

export function resendAdminSetupOtp(input: { email: string }) {
  return apiPost<OtpRequestResult>("/auth/admin/setup/resend", input);
}

export function verifyAdminSetupOtp(input: { email: string; code: string }) {
  return apiPost<{ verified: boolean; credentialsEmailed: boolean; email: string }>("/auth/admin/setup/verify", input);
}

export function verifyAdminInvite(input: { email: string; token: string }) {
  return apiPost<{ verified: boolean; credentialsEmailed: boolean; email: string }>("/auth/admin/invite/verify", input);
}

export async function verifyUserInvite(input: { token: string; email?: string; force?: boolean }) {
  const data = await apiPost<{
    verified: boolean;
    credentialsEmailed: boolean;
    email: string;
    accessToken: string;
    user: AuthUser;
  }>("/auth/user/invite/verify", input);
  if (data.accessToken) {
    setAccessToken(data.accessToken);
  }
  return data;
}

/** POST /api/v1/auth/refresh — uses the httpOnly cookie, returns a fresh access token. */
export async function refreshSession() {
  return refreshSessionOnce() as Promise<{ accessToken: string; user: AuthUser }>;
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
