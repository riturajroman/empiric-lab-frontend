"use client";

import { Field, Input } from "@/components/admin/ui";

export type ToneSwatch = {
  id: string;
  label: string;
  color: string;
};

/** Brand tones used across reference-book categories / ebook cards. */
export const REFERENCE_TONE_SWATCHES: ToneSwatch[] = [
  { id: "blue", label: "Blue", color: "#1D59AB" },
  { id: "navy", label: "Navy", color: "#00438E" },
  { id: "sky", label: "Sky", color: "#3B77C9" },
  { id: "orange", label: "Orange", color: "#EA4E1A" },
  { id: "teal", label: "Teal", color: "#0B7A75" },
  { id: "slate", label: "Slate", color: "#334155" },
];

export const HERO_STAT_TONE_SWATCHES: ToneSwatch[] = [
  { id: "green", label: "Green", color: "#16A34A" },
  { id: "amber", label: "Amber", color: "#D97706" },
  { id: "pink", label: "Pink", color: "#DB2777" },
  { id: "blue", label: "Blue", color: "#1D59AB" },
];

function normalizeHex(value: string): string {
  const raw = value.trim();
  if (/^#([0-9a-f]{3})$/i.test(raw)) {
    return `#${raw[1]}${raw[1]}${raw[2]}${raw[2]}${raw[3]}${raw[3]}`.toUpperCase();
  }
  if (/^#([0-9a-f]{6})$/i.test(raw)) return raw.toUpperCase();
  return "";
}

/** Resolve named tone id or custom #hex to a CSS color. */
export function resolveToneColor(
  value: string | null | undefined,
  swatches: ToneSwatch[] = REFERENCE_TONE_SWATCHES,
): string {
  const raw = value?.trim() || "";
  const hex = normalizeHex(raw);
  if (hex) return hex;
  return swatches.find((s) => s.id === raw)?.color ?? swatches[0]?.color ?? "#1D59AB";
}

function resolveSwatchColor(value: string, swatches: ToneSwatch[]): string {
  return resolveToneColor(value, swatches);
}

/**
 * Visual tone/color picker — preset brand swatches + always-visible custom hex picker.
 * Stores either a named tone id (`blue`) or a `#hex` value.
 */
export function ToneColorPicker({
  label = "Color tone",
  value,
  onChange,
  disabled,
  swatches = REFERENCE_TONE_SWATCHES,
  allowCustom = true,
  hint,
}: {
  label?: string;
  value: string | null | undefined;
  onChange: (tone: string) => void;
  disabled?: boolean;
  swatches?: ToneSwatch[];
  allowCustom?: boolean;
  hint?: string;
}) {
  const current = (value?.trim() || swatches[0]?.id || "blue").trim();
  const isCustom = !swatches.some((s) => s.id === current);
  const activeColor = resolveSwatchColor(current, swatches);

  return (
    <Field label={label} hint={hint}>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {swatches.map((swatch) => {
            const active = current === swatch.id;
            return (
              <button
                key={swatch.id}
                type="button"
                disabled={disabled}
                title={swatch.label}
                aria-label={swatch.label}
                aria-pressed={active}
                onClick={() => onChange(swatch.id)}
                className={`relative inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-black/10 shadow-sm transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  active ? "ring-2 ring-primary-700 ring-offset-2" : "hover:scale-105"
                }`}
                style={{ backgroundColor: swatch.color }}
              >
                <span className="sr-only">{swatch.label}</span>
              </button>
            );
          })}
        </div>

        {allowCustom ? (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
            <label className="relative inline-flex size-10 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-slate-300 bg-white shadow-sm">
              <span className="absolute inset-0" style={{ backgroundColor: activeColor }} />
              <input
                type="color"
                disabled={disabled}
                value={activeColor}
                onChange={(e) => onChange(e.target.value.toUpperCase())}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
                aria-label="Pick custom color"
              />
            </label>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Custom color</p>
              <Input
                value={isCustom ? current : activeColor}
                disabled={disabled}
                placeholder="#1D59AB"
                className="mt-1 font-mono text-sm"
                onChange={(e) => {
                  const next = e.target.value.trim();
                  if (!next) {
                    onChange(swatches[0]?.id || "blue");
                    return;
                  }
                  const hex = normalizeHex(next.startsWith("#") ? next : `#${next}`);
                  if (hex) onChange(hex);
                  else onChange(next);
                }}
              />
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span
              className="inline-block size-3.5 rounded-full border border-slate-200"
              style={{ backgroundColor: activeColor }}
            />
            <span className="font-medium text-slate-700">
              {swatches.find((s) => s.id === current)?.label ?? current}
            </span>
          </div>
        )}
      </div>
    </Field>
  );
}
