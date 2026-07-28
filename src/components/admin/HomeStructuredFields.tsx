"use client";

import { useState } from "react";
import { Plus, Trash2, GripVertical } from "lucide-react";
import { Button, Field, Input, Select } from "@/components/admin/ui";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import { IconPickerField } from "@/components/admin/IconPickerField";
import { RichTextEditor } from "@/components/admin/RichTextEditor";

function newId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

/** Ordered list of plain strings (expertise tags, etc.). */
export function StringListEditor({
  label,
  value,
  onChange,
  placeholder = "Add item…",
  disabled,
}: {
  label: string;
  value: unknown;
  onChange: (next: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  const items = Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];

  return (
    <div className="sm:col-span-2">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-800">{label}</span>
        {!disabled ? (
          <Button type="button" variant="secondary" onClick={() => onChange([...items, ""])}>
            <Plus className="size-3.5" /> Add
          </Button>
        ) : null}
      </div>
      <div className="space-y-2">
        {items.length === 0 ? <p className="text-xs text-slate-400">No items yet.</p> : null}
        {items.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <Input
              value={item}
              placeholder={placeholder}
              disabled={disabled}
              onChange={(e) => {
                const next = [...items];
                next[index] = e.target.value;
                onChange(next);
              }}
            />
            {!disabled ? (
              <button
                type="button"
                aria-label="Remove"
                className="cursor-pointer rounded-lg p-2 text-red-600 hover:bg-red-50"
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                <Trash2 className="size-4" />
              </button>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Who-we-are paragraphs — one Tiptap editor per paragraph. */
export function ParagraphListEditor({
  label,
  value,
  onChange,
  disabled,
}: {
  label: string;
  value: unknown;
  onChange: (next: string[]) => void;
  disabled?: boolean;
}) {
  const items = Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];

  return (
    <div className="sm:col-span-2 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-800">{label}</span>
        {!disabled ? (
          <Button type="button" variant="secondary" onClick={() => onChange([...items, "<p></p>"])}>
            <Plus className="size-3.5" /> Add paragraph
          </Button>
        ) : null}
      </div>
      {items.length === 0 ? <p className="text-xs text-slate-400">No paragraphs yet.</p> : null}
      {items.map((html, index) => (
        <div key={index} className="rounded-xl border border-slate-200 p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Paragraph {index + 1}</span>
            {!disabled ? (
              <button
                type="button"
                className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                Remove
              </button>
            ) : null}
          </div>
          {disabled ? (
            <div className="prose prose-sm max-w-none rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3" dangerouslySetInnerHTML={{ __html: html }} />
          ) : (
            <RichTextEditor value={html} onChange={(next) => {
              const copy = [...items];
              copy[index] = next;
              onChange(copy);
            }} />
          )}
        </div>
      ))}
    </div>
  );
}

type FeatureItem = { id: string; label: string };

export function FeatureListEditor({
  label,
  value,
  onChange,
  disabled,
}: {
  label: string;
  value: unknown;
  onChange: (next: FeatureItem[]) => void;
  disabled?: boolean;
}) {
  const items: FeatureItem[] = Array.isArray(value)
    ? value
        .filter((v): v is Record<string, unknown> => Boolean(v) && typeof v === "object")
        .map((v, i) => ({
          id: typeof v.id === "string" && v.id ? v.id : `feature-${i}`,
          label: typeof v.label === "string" ? v.label : typeof v.title === "string" ? v.title : "",
        }))
    : [];

  return (
    <div className="sm:col-span-2 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-800">{label}</span>
        {!disabled ? (
          <Button type="button" variant="secondary" onClick={() => onChange([...items, { id: newId("feature"), label: "" }])}>
            <Plus className="size-3.5" /> Add feature
          </Button>
        ) : null}
      </div>
      {items.map((item, index) => (
        <div key={item.id} className="flex items-center gap-2">
          <GripVertical className="size-4 shrink-0 text-slate-300" />
          <Input
            value={item.label}
            placeholder="Feature label"
            disabled={disabled}
            onChange={(e) => {
              const next = [...items];
              next[index] = { ...item, label: e.target.value };
              onChange(next);
            }}
          />
          {!disabled ? (
            <button
              type="button"
              aria-label="Remove"
              className="cursor-pointer rounded-lg p-2 text-red-600 hover:bg-red-50"
              onClick={() => onChange(items.filter((_, i) => i !== index))}
            >
              <Trash2 className="size-4" />
            </button>
          ) : null}
        </div>
      ))}
    </div>
  );
}

type HeroStat = { id: string; icon: string; value: string; label: string };

export function HeroStatsEditor({
  value,
  onChange,
  disabled,
}: {
  value: unknown;
  onChange: (next: HeroStat[]) => void;
  disabled?: boolean;
}) {
  const items: HeroStat[] = Array.isArray(value)
    ? value
        .filter((v): v is Record<string, unknown> => Boolean(v) && typeof v === "object")
        .map((v, i) => ({
          id: typeof v.id === "string" && v.id ? v.id : `stat-${i}`,
          icon: typeof v.icon === "string" ? v.icon : "",
          value: typeof v.value === "string" ? v.value : "",
          label: typeof v.label === "string" ? v.label : "",
        }))
    : [];

  return (
    <div className="sm:col-span-2 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-800">Hero stats</span>
        {!disabled ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() => onChange([...items, { id: newId("stat"), icon: "", value: "", label: "" }])}
          >
            <Plus className="size-3.5" /> Add stat
          </Button>
        ) : null}
      </div>
      {items.map((item, index) => (
        <div key={item.id} className="rounded-xl border border-slate-200 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Stat {index + 1}</span>
            {!disabled ? (
              <button
                type="button"
                className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                Remove
              </button>
            ) : null}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Value">
              <Input
                value={item.value}
                disabled={disabled}
                placeholder="100%"
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, value: e.target.value };
                  onChange(next);
                }}
              />
            </Field>
            <Field label="Label">
              <Input
                value={item.label}
                disabled={disabled}
                placeholder="Success rate"
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, label: e.target.value };
                  onChange(next);
                }}
              />
            </Field>
            <div className="sm:col-span-2">
              <IconPickerField
                label="Icon"
                hint="Search Iconify — same picker as category stats."
                value={item.icon || null}
                disabled={disabled}
                onChange={(icon) => {
                  const next = [...items];
                  next[index] = { ...item, icon: icon || "" };
                  onChange(next);
                }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Trusted-by avatar circle images — pick/upload with live preview. */
export function AvatarListEditor({
  value,
  onChange,
  disabled,
}: {
  value: unknown;
  onChange: (next: string[]) => void;
  disabled?: boolean;
}) {
  const urls = Array.isArray(value)
    ? value
        .map((v) => {
          if (typeof v === "string" && v.trim() && v !== "__pending__") return v.trim();
          if (v && typeof v === "object") {
            const o = v as Record<string, unknown>;
            if (typeof o.url === "string" && o.url.trim()) return o.url.trim();
            if (typeof o.src === "string" && o.src.trim()) return o.src.trim();
          }
          return null;
        })
        .filter((v): v is string => Boolean(v))
    : [];

  const [pendingCount, setPendingCount] = useState(0);
  const slots: (string | null)[] = [...urls, ...Array.from({ length: pendingCount }, () => null)];

  return (
    <div className="sm:col-span-2 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-800">Trusted-by avatars</span>
        {!disabled ? (
          <Button type="button" variant="secondary" onClick={() => setPendingCount((n) => n + 1)}>
            <Plus className="size-3.5" /> Add avatar
          </Button>
        ) : null}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {slots.map((url, index) => (
          <div key={url ? `${url}-${index}` : `pending-${index}`} className="rounded-xl border border-slate-200 p-3">
            <MediaPickerField
              label={`Avatar ${index + 1}`}
              value={url ? { id: url, url } : null}
              onChange={(asset) => {
                const isExisting = index < urls.length;
                if (!asset?.url) {
                  if (isExisting) onChange(urls.filter((_, i) => i !== index));
                  else setPendingCount((n) => Math.max(0, n - 1));
                  return;
                }
                if (isExisting) {
                  const copy = [...urls];
                  copy[index] = asset.url;
                  onChange(copy);
                } else {
                  onChange([...urls, asset.url]);
                  setPendingCount((n) => Math.max(0, n - 1));
                }
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

type CompanyItem = { id: string; name: string; logo: string };

export function CompaniesEditor({
  value,
  onChange,
  disabled,
}: {
  value: unknown;
  onChange: (next: CompanyItem[]) => void;
  disabled?: boolean;
}) {
  const items: CompanyItem[] = Array.isArray(value)
    ? value
        .filter((v): v is Record<string, unknown> => Boolean(v) && typeof v === "object")
        .map((v, i) => ({
          id: typeof v.id === "string" && v.id ? v.id : `company-${i}`,
          name: typeof v.name === "string" ? v.name : "",
          logo: typeof v.logo === "string" ? v.logo : "",
        }))
    : [];

  return (
    <div className="sm:col-span-2 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-800">Companies worked with</span>
        {!disabled ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() => onChange([...items, { id: newId("company"), name: "", logo: "" }])}
          >
            <Plus className="size-3.5" /> Add company
          </Button>
        ) : null}
      </div>
      {items.map((item, index) => (
        <div key={item.id} className="rounded-xl border border-slate-200 p-4">
          <div className="mb-3 flex justify-end">
            {!disabled ? (
              <button
                type="button"
                className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                Remove
              </button>
            ) : null}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Company name">
              <Input
                value={item.name}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, name: e.target.value };
                  onChange(next);
                }}
              />
            </Field>
            <div className="sm:col-span-2">
              <MediaPickerField
                label="Company logo"
                value={item.logo ? { id: item.logo, url: item.logo } : null}
                onChange={(asset) => {
                  const next = [...items];
                  next[index] = { ...item, logo: asset?.url ?? "" };
                  onChange(next);
                }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function StatusSelect({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  return (
    <Select value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
      <option value="DRAFT">Draft</option>
      <option value="PUBLISHED">Published</option>
      <option value="ARCHIVED">Archived</option>
    </Select>
  );
}
