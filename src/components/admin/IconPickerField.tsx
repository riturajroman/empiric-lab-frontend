"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@iconify/react";
import { Search, X } from "lucide-react";
import { Button, EmptyState, Field, Spinner } from "@/components/admin/ui";
import { isImageIconSrc, resolveIconifyName } from "@/components/ui/CmsIcon";
import CmsIcon from "@/components/ui/CmsIcon";

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

const SUGGESTIONS = [
  "lucide:user",
  "lucide:users",
  "lucide:building-2",
  "lucide:globe",
  "lucide:shield-check",
  "lucide:award",
  "lucide:briefcase",
  "lucide:graduation-cap",
  "mdi:account-group",
  "mdi:certificate",
  "mdi:earth",
  "ph:users-three-bold",
];

async function searchIcons(query: string): Promise<string[]> {
  const q = query.trim();
  if (!q) return SUGGESTIONS;
  try {
    const res = await fetch(
      `https://api.iconify.design/search?query=${encodeURIComponent(q)}&limit=64`,
      { signal: AbortSignal.timeout(8000) },
    );
    if (!res.ok) return SUGGESTIONS.filter((s) => s.includes(q.toLowerCase()));
    const json = (await res.json()) as { icons?: string[] };
    return Array.isArray(json.icons) && json.icons.length > 0 ? json.icons : [];
  } catch {
    return SUGGESTIONS.filter((s) => s.toLowerCase().includes(q.toLowerCase()));
  }
}

export function IconPickerModal({
  open,
  onClose,
  onSelect,
  initialQuery = "",
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (icon: string) => void;
  initialQuery?: string;
}) {
  const isClient = useIsClient();
  const [prevOpen, setPrevOpen] = useState(open);
  const [query, setQuery] = useState(initialQuery);
  const [icons, setIcons] = useState<string[]>(SUGGESTIONS);
  const [loading, setLoading] = useState(false);

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setQuery(initialQuery);
    }
  }

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const handle = window.setTimeout(async () => {
      setLoading(true);
      const results = await searchIcons(query);
      if (!cancelled) {
        setIcons(results);
        setLoading(false);
      }
    }, query.trim() ? 280 : 0);
    return () => {
      cancelled = true;
      window.clearTimeout(handle);
    };
  }, [open, query]);

  if (!open || !isClient) return null;

  return createPortal(
    <div className="fixed inset-0 z-180 flex items-center justify-center p-4" role="presentation">
      <button type="button" aria-label="Close" className="absolute inset-0 cursor-pointer bg-slate-900/50" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 flex max-h-[85dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h3 className="font-heading text-base font-bold text-slate-900">Choose an icon</h3>
            <p className="mt-0.5 text-xs text-slate-500">Search Iconify — click an icon to use it</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="cursor-pointer rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="size-5" strokeWidth={2} />
          </button>
        </div>

        <div className="border-b border-slate-200 px-5 py-3">
          <label className="relative block">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search icons… e.g. users, certificate, globe"
              className="h-10 w-full rounded-lg border border-slate-300 bg-white pr-3 pl-10 text-sm outline-none focus:border-primary-700 focus:ring-2 focus:ring-primary-700/20"
            />
          </label>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <div className="flex justify-center py-12">
              <Spinner />
            </div>
          ) : icons.length === 0 ? (
            <EmptyState message="No icons matched that search. Try another word." />
          ) : (
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
              {icons.map((name) => (
                <button
                  key={name}
                  type="button"
                  title={name}
                  onClick={() => {
                    onSelect(name);
                    onClose();
                  }}
                  className="flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border border-slate-200 px-2 py-3 text-slate-700 transition hover:border-primary-700 hover:bg-primary-700/5 hover:text-primary-700"
                >
                  <Icon icon={name} className="size-7" />
                  <span className="w-full truncate text-[10px] text-slate-500">{name.split(":").pop()}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** Compact field — preview + Change / Clear, same UX pattern as MediaPickerField. */
export function IconPickerField({
  label,
  value,
  onChange,
  disabled,
  hint,
  /** Hide technical Iconify ids (e.g. lucide:users) for non-technical editors. */
  friendlyLabel = false,
}: {
  label?: string;
  value: string | null | undefined;
  onChange: (icon: string | null) => void;
  disabled?: boolean;
  hint?: string;
  friendlyLabel?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const raw = value?.trim() || "";
  const resolved = resolveIconifyName(raw) ?? (isImageIconSrc(raw) ? raw : null);
  const labelText = resolved
    ? isImageIconSrc(resolved)
      ? "Custom image icon"
      : friendlyLabel
        ? "Icon selected — this appears on the public card"
        : resolved
    : "No icon selected";

  return (
    <div>
      {label ? (
        <Field label={label} hint={hint}>
          <div className="flex items-center gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700">
              {resolved ? <CmsIcon icon={resolved} className="size-7" imageSize={28} /> : <span className="text-xs text-slate-400">None</span>}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-800">{labelText}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button type="button" variant="secondary" disabled={disabled} onClick={() => setOpen(true)}>
                  {resolved ? "Change icon" : "Choose icon"}
                </Button>
                {resolved && !disabled ? (
                  <Button type="button" variant="secondary" onClick={() => onChange(null)}>
                    Remove
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        </Field>
      ) : (
        <div className="flex items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50">
            {resolved ? <CmsIcon icon={resolved} className="size-7" imageSize={28} /> : <span className="text-xs text-slate-400">None</span>}
          </div>
          <Button type="button" variant="secondary" disabled={disabled} onClick={() => setOpen(true)}>
            {resolved ? "Change icon" : "Choose icon"}
          </Button>
        </div>
      )}
      <IconPickerModal open={open} onClose={() => setOpen(false)} onSelect={(icon) => onChange(icon)} />
    </div>
  );
}
