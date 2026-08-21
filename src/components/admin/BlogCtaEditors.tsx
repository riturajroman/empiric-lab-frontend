"use client";

/**
 * Per-post CTA editors (membership banner + sidebar course CTA + hero buttons).
 * Stored as JSON on each BlogPost — every inner blog can differ.
 */
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import { Field, Input, Textarea } from "@/components/admin/ui";
import type { AdminMediaAsset } from "@/lib/admin-api";

export type MembershipCtaJson = {
  heading: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  imageAlt: string;
};

export type CourseCtaJson = {
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  imageAlt: string;
};

export type HeroCtaJson = {
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  brochureLabel?: string;
};

export const EMPTY_MEMBERSHIP_CTA: MembershipCtaJson = {
  heading: "Master the Right Skills & Boost Your Career",
  subtitle: "Avail your free 1:1 mentorship session",
  ctaLabel: "Schedule Free Call!",
  ctaHref: "/safe",
  image: "",
  imageAlt: "",
};

export const EMPTY_COURSE_CTA: CourseCtaJson = {
  eyebrow: "Recommended next step",
  title: "",
  description: "",
  ctaLabel: "Explore course",
  ctaHref: "/safe",
  image: "",
  imageAlt: "",
};

export const EMPTY_HERO_CTA: HeroCtaJson = {
  primaryLabel: "Explore Courses",
  primaryHref: "/safe",
  secondaryLabel: "Contact Us",
  secondaryHref: "/contact-us#enquiry",
};

function asStringRecord(value: unknown): Record<string, string> {
  if (!value || typeof value !== "object") return {};
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).filter(([, v]) => typeof v === "string"),
  ) as Record<string, string>;
}

export function parseMembershipCta(value: unknown): MembershipCtaJson {
  return { ...EMPTY_MEMBERSHIP_CTA, ...asStringRecord(value) };
}

export function parseCourseCta(value: unknown): CourseCtaJson {
  return { ...EMPTY_COURSE_CTA, ...asStringRecord(value) };
}

export function parseHeroCta(value: unknown): HeroCtaJson {
  const raw = asStringRecord(value);
  const secondaryLabel =
    raw.secondaryLabel ||
    (raw.brochureLabel && raw.brochureLabel !== "Download Brochure"
      ? raw.brochureLabel
      : "Contact Us");
  const secondaryHref = raw.secondaryHref || "/contact-us#enquiry";
  return {
    ...EMPTY_HERO_CTA,
    ...raw,
    secondaryLabel,
    secondaryHref,
  };
}

export function MembershipCtaEditor({
  value,
  onChange,
  disabled,
}: {
  value: unknown;
  onChange: (next: MembershipCtaJson) => void;
  disabled?: boolean;
}) {
  const data = parseMembershipCta(value);
  function set<K extends keyof MembershipCtaJson>(key: K, next: MembershipCtaJson[K]) {
    onChange({ ...data, [key]: next });
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field label="Heading" className="sm:col-span-2">
        <Input value={data.heading} disabled={disabled} onChange={(e) => set("heading", e.target.value)} />
      </Field>
      <Field label="Subtitle" className="sm:col-span-2">
        <Input value={data.subtitle} disabled={disabled} onChange={(e) => set("subtitle", e.target.value)} />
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
          folder="blogs"
          withAlt
          value={data.image ? { id: data.image, url: data.image, altText: data.imageAlt } : null}
          onChange={(asset: AdminMediaAsset | null) =>
            onChange({
              ...data,
              image: asset?.url ?? "",
              imageAlt: asset?.altText ?? data.imageAlt,
            })
          }
        />
      </div>
      <Field label="Image alt text" className="sm:col-span-2" hint="Shown to screen readers; also set when picking the image.">
        <Input value={data.imageAlt} disabled={disabled} onChange={(e) => set("imageAlt", e.target.value)} />
      </Field>
    </div>
  );
}

export function CourseCtaEditor({
  value,
  onChange,
  disabled,
}: {
  value: unknown;
  onChange: (next: CourseCtaJson) => void;
  disabled?: boolean;
}) {
  const data = parseCourseCta(value);
  function set<K extends keyof CourseCtaJson>(key: K, next: CourseCtaJson[K]) {
    onChange({ ...data, [key]: next });
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field label="Eyebrow" hint='e.g. "Recommended next step"'>
        <Input value={data.eyebrow} disabled={disabled} onChange={(e) => set("eyebrow", e.target.value)} />
      </Field>
      <Field label="Course title">
        <Input value={data.title} disabled={disabled} onChange={(e) => set("title", e.target.value)} />
      </Field>
      <Field label="Description" className="sm:col-span-2">
        <Textarea rows={3} value={data.description} disabled={disabled} onChange={(e) => set("description", e.target.value)} />
      </Field>
      <Field label="CTA label">
        <Input value={data.ctaLabel} disabled={disabled} onChange={(e) => set("ctaLabel", e.target.value)} />
      </Field>
      <Field label="CTA link">
        <Input value={data.ctaHref} disabled={disabled} onChange={(e) => set("ctaHref", e.target.value)} />
      </Field>
      <div className="sm:col-span-2">
        <MediaPickerField
          label="Course thumbnail"
          folder="blogs"
          withAlt
          value={data.image ? { id: data.image, url: data.image, altText: data.imageAlt } : null}
          onChange={(asset: AdminMediaAsset | null) =>
            onChange({
              ...data,
              image: asset?.url ?? "",
              imageAlt: asset?.altText ?? data.imageAlt,
            })
          }
        />
      </div>
      <Field label="Image alt text" className="sm:col-span-2">
        <Input value={data.imageAlt} disabled={disabled} onChange={(e) => set("imageAlt", e.target.value)} />
      </Field>
    </div>
  );
}

export function HeroCtaEditor({
  value,
  onChange,
  disabled,
}: {
  value: unknown;
  onChange: (next: HeroCtaJson) => void;
  disabled?: boolean;
}) {
  const data = parseHeroCta(value);
  function set<K extends keyof HeroCtaJson>(key: K, next: HeroCtaJson[K]) {
    onChange({ ...data, [key]: next });
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field label="Primary CTA label">
        <Input value={data.primaryLabel} disabled={disabled} onChange={(e) => set("primaryLabel", e.target.value)} />
      </Field>
      <Field label="Primary CTA link">
        <Input value={data.primaryHref} disabled={disabled} onChange={(e) => set("primaryHref", e.target.value)} />
      </Field>
      <Field label="Secondary CTA label">
        <Input value={data.secondaryLabel} disabled={disabled} onChange={(e) => set("secondaryLabel", e.target.value)} />
      </Field>
      <Field label="Secondary CTA link" hint="Defaults to /contact-us#enquiry">
        <Input value={data.secondaryHref} disabled={disabled} onChange={(e) => set("secondaryHref", e.target.value)} />
      </Field>
    </div>
  );
}
