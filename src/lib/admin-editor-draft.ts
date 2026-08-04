/**
 * Browser-local drafts for long CMS edits.
 * Survives session bounces / tab reloads so non-tech admins don't lose work.
 */

export type AdminEditorDraft<T> = {
  key: string;
  updatedAt: number;
  version: number | null;
  value: T;
};

const PREFIX = "el_admin_draft:";
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

function storageKey(key: string) {
  return `${PREFIX}${key}`;
}

export function readAdminDraft<T>(key: string): AdminEditorDraft<T> | null {
  if (typeof window === "undefined" || !key) return null;
  try {
    const raw = window.localStorage.getItem(storageKey(key));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminEditorDraft<T>;
    if (!parsed || parsed.key !== key || typeof parsed.updatedAt !== "number" || parsed.value === undefined) {
      return null;
    }
    if (Date.now() - parsed.updatedAt > MAX_AGE_MS) {
      window.localStorage.removeItem(storageKey(key));
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function writeAdminDraft<T>(key: string, value: T, version: number | null = null) {
  if (typeof window === "undefined" || !key) return;
  const draft: AdminEditorDraft<T> = { key, value, version, updatedAt: Date.now() };
  try {
    window.localStorage.setItem(storageKey(key), JSON.stringify(draft));
  } catch {
    // Quota / private mode — ignore.
  }
}

export function clearAdminDraft(key: string) {
  if (typeof window === "undefined" || !key) return;
  window.localStorage.removeItem(storageKey(key));
}

/**
 * Prefer a local draft when it matches the server version, or when it's recent
 * (covers the common "session bounced while editing" case).
 */
export function takeAdminDraftValue<T>(
  key: string,
  serverVersion?: number | null,
): { value: T; updatedAt: number } | null {
  const draft = readAdminDraft<T>(key);
  if (!draft) return null;
  const versionOk =
    serverVersion == null ||
    draft.version == null ||
    draft.version === serverVersion ||
    Date.now() - draft.updatedAt < MAX_AGE_MS;
  if (!versionOk) return null;
  return { value: draft.value, updatedAt: draft.updatedAt };
}
