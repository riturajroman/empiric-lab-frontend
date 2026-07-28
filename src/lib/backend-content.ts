/**
 * Request-memoized public GET for `frontend/src/data/*.ts` getters.
 * Returns `null` on timeout/error/non-OK. Home CMS treats `null` as
 * maintenance; other modules may still fall back to local defaults.
 *
 * Caching: in development we always bypass the Next fetch cache so admin
 * edits show on refresh immediately. In production we ISR-cache briefly
 * (`revalidate: 10`) instead of a full minute.
 */
import { cache } from "react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:4000/api/v1";
const TIMEOUT_MS = 2500;
const IS_DEV = process.env.NODE_ENV === "development";

async function fetchBackendJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      ...(IS_DEV
        ? { cache: "no-store" as const }
        : { next: { revalidate: 10, tags: ["cms-content"] } }),
    });
    if (!res.ok) return null;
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
export const getBackendJson = cache(fetchBackendJson) as <T>(path: string) => Promise<T | null>;

/** `value` if it's a non-empty string, else `fallback` — the core "backend field
 * present and populated?" check used throughout the wired data getters. */
export function str(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim().length > 0 ? value : fallback;
}

/** `value` if it's a non-empty array of non-empty strings, else `fallback`. */
export function strArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value) || value.length === 0) return fallback;
  return value.every((v) => typeof v === "string" && v.trim().length > 0) ? (value as string[]) : fallback;
}
