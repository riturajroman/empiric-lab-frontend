/**
 * Fail-open, request-memoized public GET for the `frontend/src/data/*.ts`
 * getters being incrementally wired to the backend CMS (plan's
 * "frontend-data-wiring" todo). Every caller MUST treat a `null` return as
 * "fall back to the existing static default for this field" — never as an
 * error to surface — since these getters back marketing pages that must
 * never break or visibly regress if the backend is briefly unreachable or a
 * field hasn't been populated by an admin yet. Mirrors the same
 * timeout/revalidate/fail-open pattern already used by `site-settings.ts`.
 */
import { cache } from "react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:4000/api/v1";
const TIMEOUT_MS = 2500;

async function fetchBackendJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate: 60 },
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
