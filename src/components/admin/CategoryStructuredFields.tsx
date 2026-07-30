"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button, Field, Input, Select, Textarea } from "@/components/admin/ui";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import { IconPickerField } from "@/components/admin/IconPickerField";
import { AvatarListEditor, FeatureListEditor } from "@/components/admin/HomeStructuredFields";

function newId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

type PageHeroStat = {
  id: string;
  value: string;
  label: string;
  icon: string;
  tone: "green" | "amber" | "pink" | "blue";
};

const TONE_OPTIONS = ["green", "amber", "pink", "blue"] as const;

function asRecordArray(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) return [];
  return value.filter((v): v is Record<string, unknown> => Boolean(v) && typeof v === "object");
}

export function CategoryHeroStatsEditor({
  value,
  onChange,
  disabled,
}: {
  value: unknown;
  onChange: (next: PageHeroStat[]) => void;
  disabled?: boolean;
}) {
  const items: PageHeroStat[] = asRecordArray(value).map((v, i) => ({
    id: typeof v.id === "string" && v.id ? v.id : `stat-${i}`,
    value: typeof v.value === "string" ? v.value : "",
    label: typeof v.label === "string" ? v.label : "",
    icon: typeof v.icon === "string" && v.icon ? v.icon : "lucide:user",
    tone: TONE_OPTIONS.includes(v.tone as PageHeroStat["tone"])
      ? (v.tone as PageHeroStat["tone"])
      : "green",
  }));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-800">Hero stats bar</span>
        {!disabled ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              onChange([
                ...items,
                { id: newId("stat"), value: "", label: "", icon: "lucide:user", tone: "green" },
              ])
            }
          >
            <Plus className="size-3.5" /> Add stat
          </Button>
        ) : null}
      </div>
      {items.length === 0 ? <p className="text-xs text-slate-400">No stats yet.</p> : null}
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
                placeholder="500,000+"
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
                placeholder="Professional Enrolled"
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
                value={item.icon}
                disabled={disabled}
                onChange={(icon) => {
                  const next = [...items];
                  next[index] = { ...item, icon: icon || "lucide:user" };
                  onChange(next);
                }}
              />
            </div>
            <Field label="Tone">
              <Select
                value={item.tone}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, tone: e.target.value as PageHeroStat["tone"] };
                  onChange(next);
                }}
              >
                {TONE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </div>
      ))}
    </div>
  );
}

type MentorshipCta = {
  titleBefore: string;
  titleHighlight: string;
  titleAfter: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  imageAlt: string;
};

const EMPTY_MENTORSHIP: MentorshipCta = {
  titleBefore: "",
  titleHighlight: "",
  titleAfter: "",
  description: "",
  ctaLabel: "",
  ctaHref: "#drop-query",
  image: "",
  imageAlt: "",
};

export function MentorshipCtaEditor({
  value,
  onChange,
  disabled,
}: {
  value: unknown;
  onChange: (next: MentorshipCta) => void;
  disabled?: boolean;
}) {
  const data: MentorshipCta =
    value && typeof value === "object"
      ? {
          ...EMPTY_MENTORSHIP,
          ...(Object.fromEntries(
            Object.entries(value as Record<string, unknown>).filter(([, v]) => typeof v === "string"),
          ) as Partial<MentorshipCta>),
        }
      : EMPTY_MENTORSHIP;

  function set<K extends keyof MentorshipCta>(key: K, next: MentorshipCta[K]) {
    onChange({ ...data, [key]: next });
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field label="Title before highlight" className="sm:col-span-2">
        <Input value={data.titleBefore} disabled={disabled} onChange={(e) => set("titleBefore", e.target.value)} />
      </Field>
      <Field label="Highlighted words">
        <Input value={data.titleHighlight} disabled={disabled} onChange={(e) => set("titleHighlight", e.target.value)} />
      </Field>
      <Field label="Title after highlight">
        <Input value={data.titleAfter} disabled={disabled} onChange={(e) => set("titleAfter", e.target.value)} />
      </Field>
      <Field label="Description" className="sm:col-span-2">
        <Textarea value={data.description} disabled={disabled} onChange={(e) => set("description", e.target.value)} />
      </Field>
      <Field label="CTA label">
        <Input value={data.ctaLabel} disabled={disabled} onChange={(e) => set("ctaLabel", e.target.value)} />
      </Field>
      <Field label="CTA link">
        <Input value={data.ctaHref} disabled={disabled} onChange={(e) => set("ctaHref", e.target.value)} />
      </Field>
      <div className="sm:col-span-2">
        <MediaPickerField
          label="CTA image"
          folder="course-categories"
          value={data.image ? { id: data.image, url: data.image } : null}
          onChange={(asset) => set("image", asset?.url ?? "")}
        />
      </div>
      <Field label="Image alt text" className="sm:col-span-2">
        <Input value={data.imageAlt} disabled={disabled} onChange={(e) => set("imageAlt", e.target.value)} />
      </Field>
    </div>
  );
}

type LeadStat = {
  id: string;
  icon: string;
  value: string;
  label: string;
};

export const DEFAULT_CATEGORY_LEAD_STATS: LeadStat[] = [
  { id: "members", icon: "lucide:users", value: "3,00,000+", label: "Professionals Trained" },
  { id: "batches", icon: "lucide:calendar", value: "1,200+", label: "Live Batches Delivered" },
  { id: "mentors", icon: "lucide:user", value: "150+", label: "Expert Mentors" },
  { id: "satisfaction", icon: "lucide:shield-check", value: "100%", label: "Success Rate" },
  { id: "countries", icon: "lucide:globe", value: "100+", label: "Countries" },
  { id: "workshops", icon: "lucide:building-2", value: "300+", label: "Workshops / Month" },
  { id: "enterprises", icon: "lucide:building-2", value: "500+", label: "Enterprise Clients" },
  { id: "rating", icon: "lucide:star", value: "4.9★", label: "Learner Rating" },
];

export function LeadStatsEditor({
  value,
  onChange,
  disabled,
}: {
  value: unknown;
  onChange: (next: LeadStat[]) => void;
  disabled?: boolean;
}) {
  const items: LeadStat[] = asRecordArray(value).map((v, i) => ({
    id: typeof v.id === "string" && v.id ? v.id : `lead-${i}`,
    icon: typeof v.icon === "string" && v.icon ? v.icon : "lucide:users",
    value: typeof v.value === "string" ? v.value : "",
    label: typeof v.label === "string" ? v.label : "",
  }));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-slate-800">Left stats (with icons)</span>
        {!disabled ? (
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => onChange(DEFAULT_CATEGORY_LEAD_STATS.map((s) => ({ ...s })))}
            >
              Load starter stats
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                onChange([...items, { id: newId("lead"), icon: "lucide:users", value: "", label: "" }])
              }
            >
              <Plus className="size-3.5" /> Add stat
            </Button>
          </div>
        ) : null}
      </div>
      <p className="text-xs text-slate-500">
        First card is featured (large). Add as many stats as you need — they render in a 3-column grid on the public
        page. Values come from CMS only (nothing is hard-coded on the site).
      </p>
      {items.map((item, index) => (
        <div key={item.id} className="rounded-xl border border-slate-200 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Stat {index + 1}</span>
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
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Id">
              <Input
                value={item.id}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, id: e.target.value };
                  onChange(next);
                }}
              />
            </Field>
            <div className="sm:col-span-2">
              <IconPickerField
                label="Icon"
                value={item.icon}
                disabled={disabled}
                onChange={(icon) => {
                  const next = [...items];
                  next[index] = { ...item, icon: icon || "lucide:users" };
                  onChange(next);
                }}
              />
            </div>
            <Field label="Value">
              <Input
                value={item.value}
                disabled={disabled}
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
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, label: e.target.value };
                  onChange(next);
                }}
              />
            </Field>
          </div>
        </div>
      ))}
    </div>
  );
}

export { AvatarListEditor, FeatureListEditor };
