/**
 * Request-memoized public GET for `frontend/src/data/*.ts` getters.
 * Returns `null` on timeout/error/non-OK. Home CMS treats `null` as
 * maintenance; other modules may still fall back to local defaults.
 *
 * Always bypasses the Next fetch cache so admin CMS edits show on the
 * next page load immediately (paired with `revalidateTag("cms-content")`
 * after admin saves).
 */
import { cache } from "react";
import { getApiBaseUrl } from "@/lib/api-url";

const TIMEOUT_MS = 8000;

async function doFetch(url: string): Promise<Response | null> {
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(url, {
        signal: AbortSignal.timeout(TIMEOUT_MS),
        cache: "no-store",
        next: { tags: ["cms-content"], revalidate: 0 },
      });
      return res;
    } catch {
      if (attempt < 2) {
        await new Promise((resolve) => setTimeout(resolve, 200));
      }
    }
  }
  return null;
}

async function fetchBackendJson<T>(path: string): Promise<T | null> {
  try {
    const baseUrl = getApiBaseUrl();
    const res = await doFetch(`${baseUrl}${path}`);
    if (!res || !res.ok) return null;
    const json = (await res.json()) as { success: boolean; data?: T };
    if (!json.success || json.data === undefined) return null;
    return json.data;
  } catch {
    return null;
  }
}

/** Memoized per-request (React `cache`) so multiple `data/*.ts` getters reading the
 * same endpoint in one render (e.g. every Home section reading `GET /home`) only
 * hit the network once. */
export const getBackendJson = cache(fetchBackendJson) as <T>(
  path: string,
) => Promise<T | null>;

export type BackendListMeta = { page: number; pageSize: number; total: number };

async function fetchBackendJsonList<T>(
  path: string,
): Promise<{ items: T[]; meta: BackendListMeta } | null> {
  try {
    const baseUrl = getApiBaseUrl();
    const res = await doFetch(`${baseUrl}${path}`);
    if (!res || !res.ok) return null;
    const json = (await res.json()) as {
      success: boolean;
      data?: T[];
      meta?: BackendListMeta;
    };
    if (!json.success || json.data === undefined) return null;
    return {
      items: json.data,
      meta: json.meta ?? {
        page: 1,
        pageSize: json.data.length,
        total: json.data.length,
      },
    };
  } catch {
    return null;
  }
}

/** Same conventions as `getBackendJson`, but for paginated list endpoints that
 * also return a `meta: { page, pageSize, total }` envelope alongside `data`. */
export const getBackendJsonList = cache(fetchBackendJsonList) as <T>(
  path: string,
) => Promise<{ items: T[]; meta: BackendListMeta } | null>;

/** `value` if it's a non-empty string, else `fallback` — the core "backend field
 * present and populated?" check used throughout the wired data getters. */
export function str(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim().length > 0
    ? value
    : fallback;
}

/** `value` if it's a non-empty array of non-empty strings, else `fallback`. */
export function strArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value) || value.length === 0) return fallback;
  return value.every((v) => typeof v === "string" && v.trim().length > 0)
    ? (value as string[])
    : fallback;
}
