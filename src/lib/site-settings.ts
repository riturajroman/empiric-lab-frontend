/**
 * Public SiteSetting reader (plan Section 14 "integrations") — server-side only
 * (Server Components / layout.tsx, called on every request), backed by
 * `GET /api/v1/settings`. Powers optional enhancements (GTM, verification
 * tags) that must NEVER hang or break page rendering:
 * - Bounded with a short timeout (backend/DB hiccups must not stall every
 *   page — see the earlier smoke-test finding that a stalled DB connection
 *   can hang requests indefinitely).
 * - Revalidated periodically rather than fetched fresh on every request.
 * - Always fails open (empty settings) on any error/timeout.
 */
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:4000/api/v1";
const TIMEOUT_MS = 2000;

type PublicSettingsResponse = {
  settings: Record<string, unknown>;
  socialLinks: unknown[];
};

export async function getSiteSettings(): Promise<Record<string, unknown>> {
  try {
    const res = await fetch(`${API_BASE_URL}/settings`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate: 300 },
    });
    if (!res.ok) return {};
    const json = (await res.json()) as { success: boolean; data?: PublicSettingsResponse };
    if (!json.success || !json.data) return {};
    return json.data.settings ?? {};
  } catch {
    return {};
  }
}

/** The site's GTM container id (e.g. "GTM-XXXXXXX"), or null when unset/blank — matches the admin `gtm.containerId` SiteSetting key. */
export async function getGtmContainerId(): Promise<string | null> {
  const settings = await getSiteSettings();
  const value = settings["gtm.containerId"];
  return typeof value === "string" && value.trim() ? value.trim() : null;
}
