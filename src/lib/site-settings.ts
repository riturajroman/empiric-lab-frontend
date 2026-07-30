/**
 * Public SiteSetting reader — server-side (Root layout / Server Components).
 * Coupon/promo bar uses a separate client fetch so admin edits show instantly.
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
      cache: "no-store",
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
