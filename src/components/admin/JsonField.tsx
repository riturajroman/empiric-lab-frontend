"use client";

import { useState } from "react";
import { Field, Textarea } from "@/components/admin/ui";

/**
 * Raw-JSON editor for the schema's `*Json` columns (heroStatsJson, contentJson, etc.).
 * Structured, per-field UI for every one of these would multiply the module count several
 * times over — a validated JSON textarea keeps every field editable without expanding scope,
 * while still catching malformed input before it reaches the API.
 *
 * Only reads `value` once on mount (uncontrolled after that) so the user's in-progress typing
 * — including momentarily-invalid JSON — is never clobbered by parent re-renders. If the parent
 * loads its data asynchronously, render this with `key={item.id ?? "new"}` so it remounts (and
 * re-reads `value`) once the real data arrives.
 */
export function JsonField({
  label,
  hint,
  value,
  onChange,
  rows = 6,
}: {
  label: string;
  hint?: string;
  value: unknown;
  onChange: (value: unknown) => void;
  rows?: number;
}) {
  const [text, setText] = useState(() => (value === undefined || value === null ? "" : JSON.stringify(value, null, 2)));
  const [error, setError] = useState<string | null>(null);

  return (
    <Field label={label} hint={error ? undefined : hint}>
      <Textarea
        rows={rows}
        value={text}
        className="font-mono text-xs"
        onChange={(e) => {
          const next = e.target.value;
          setText(next);
          if (!next.trim()) {
            setError(null);
            onChange(null);
            return;
          }
          try {
            const parsed = JSON.parse(next);
            setError(null);
            onChange(parsed);
          } catch {
            setError("Invalid JSON — changes won't be saved until this is fixed.");
          }
        }}
      />
      {error ? <span className="mt-1 block text-xs font-medium text-red-600">{error}</span> : null}
    </Field>
  );
}
