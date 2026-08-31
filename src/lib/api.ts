/**
 * Thin client-side fetch wrapper for the EmpiricLab backend API
 * (see backend/src/lib/response.ts for the response envelope this mirrors).
 *
 * Used both by the 8 public lead-capture forms (client components — Server
 * Components keep using the existing `get*Data()` functions in
 * `frontend/src/data/*.ts` untouched, per the architecture plan's "zero
 */
import { getApiBaseUrl } from "@/lib/api-url";

export { getApiBaseUrl };

export type ApiMeta = { page?: number; pageSize?: number; total?: number };
export type ApiSuccess<T> = { success: true; data: T; meta?: ApiMeta };
export type ApiFailure = {
  success: false;
  error: {
    code: string;
    message: string;
    details?: { field?: string; issue: string }[];
  };
};

/** Shape returned by every paginated admin list endpoint. */
export type ApiListResult<T> = {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
};

export class ApiRequestError extends Error {
  code: string;
  details?: { field?: string; issue: string }[];
  constructor(payload: ApiFailure["error"]) {
    super(payload.message);
    this.code = payload.code;
    this.details = payload.details;
  }
}

function isAuthRefreshPath(path: string) {
  return (
    path.startsWith("/auth/refresh") ||
    path.startsWith("/auth/logout") ||
    path.startsWith("/auth/login") ||
    path.startsWith("/auth/signup/") ||
    path.startsWith("/auth/forgot/") ||
    path.startsWith("/auth/otp/") ||
    path.startsWith("/auth/admin/login") ||
    path.startsWith("/auth/admin/invite/") ||
    path.startsWith("/auth/admin/setup/") ||
    path.startsWith("/auth/admin/otp/")
  );
}

async function rawRequest<T>(
  path: string,
  init?: RequestInit,
  retried = false,
): Promise<ApiSuccess<T>> {
  let res: Response;
  try {
    const isFormData =
      typeof FormData !== "undefined" && init?.body instanceof FormData;
    const baseUrl = getApiBaseUrl();
    res = await fetch(`${baseUrl}${path}`, {
      ...init,
      // Admin data must always be fresh — browser 304 cache was serving pre-mapping
      // media payloads (no `url`/`thumbnailUrl`) and blank thumbnails in the picker.
      cache: "no-store",
      credentials: "include",
      headers: {
        ...(isFormData ? {} : { "Content-Type": "application/json" }),
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new ApiRequestError({
      code: "NETWORK_ERROR",
      message:
        "Could not reach the server. Please check your connection and try again.",
    });
  }

  const json = (await res.json().catch(() => null)) as
    | ApiSuccess<T>
    | ApiFailure
    | null;

  // Access tokens expire (~15m). Silently rotate once and retry so long admin edits don't lose work.
  if (res.status === 401 && !retried && !isAuthRefreshPath(path)) {
    try {
      const { refreshSessionOnce, getAccessToken } =
        await import("@/lib/auth-session");
      await refreshSessionOnce();
      const nextToken = getAccessToken();
      const headers = new Headers(init?.headers as HeadersInit | undefined);
      if (nextToken) headers.set("Authorization", `Bearer ${nextToken}`);
      else headers.delete("Authorization");
      return rawRequest<T>(path, { ...init, headers }, true);
    } catch {
      // fall through — surface the original 401
    }
  }

  if (!res.ok || !json || json.success === false) {
    const error =
      json && "error" in json
        ? json.error
        : {
            code: "UNKNOWN",
            message: "Something went wrong. Please try again.",
          };
    if (error.code === "CONCURRENT_SESSION_TERMINATED" && typeof window !== "undefined") {
      import("@/lib/auth-session").then(({ clearAccessToken }) => clearAccessToken()).catch(() => {});
      window.dispatchEvent(
        new CustomEvent("el-concurrent-session-terminated", { detail: error }),
      );
    }
    throw new ApiRequestError(error);
  }

  return json;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const json = await rawRequest<T>(path, init);
  return json.data;
}

/** For paginated admin list endpoints — wraps `data`/`meta` into one convenient shape. */
async function requestList<T>(
  path: string,
  init?: RequestInit,
): Promise<ApiListResult<T>> {
  const json = await rawRequest<T[]>(path, init);
  return {
    items: json.data,
    page: json.meta?.page ?? 1,
    pageSize: json.meta?.pageSize ?? json.data.length,
    total: json.meta?.total ?? json.data.length,
  };
}

function authHeaders(accessToken?: string) {
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;
}

export function apiGet<T>(path: string, accessToken?: string) {
  return request<T>(path, { method: "GET", headers: authHeaders(accessToken) });
}

export function apiGetList<T>(path: string, accessToken?: string) {
  return requestList<T>(path, {
    method: "GET",
    headers: authHeaders(accessToken),
  });
}

export function apiPost<T>(path: string, body?: unknown, accessToken?: string) {
  return request<T>(path, {
    method: "POST",
    body: body !== undefined ? JSON.stringify(body) : undefined,
    headers: authHeaders(accessToken),
  });
}

export function apiPostForm<T>(
  path: string,
  form: FormData,
  accessToken?: string,
) {
  return request<T>(path, {
    method: "POST",
    body: form,
    headers: authHeaders(accessToken),
  });
}

export function apiPatch<T>(
  path: string,
  body?: unknown,
  accessToken?: string,
) {
  return request<T>(path, {
    method: "PATCH",
    body: body !== undefined ? JSON.stringify(body) : undefined,
    headers: authHeaders(accessToken),
  });
}

export function apiPut<T>(path: string, body?: unknown, accessToken?: string) {
  return request<T>(path, {
    method: "PUT",
    body: body !== undefined ? JSON.stringify(body) : undefined,
    headers: authHeaders(accessToken),
  });
}

export function apiDelete<T>(path: string, accessToken?: string) {
  return request<T>(path, {
    method: "DELETE",
    headers: authHeaders(accessToken),
  });
}
