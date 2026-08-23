"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { ArrowRight, ChevronDown, ChevronUp, Sparkles, Trash2 } from "lucide-react";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import { Field, Input, Select, Textarea } from "@/components/admin/ui";
import {
  adminCategories,
  adminCourses,
  type AdminCategory,
  type AdminCourse,
  type AdminMediaAsset,
} from "@/lib/admin-api";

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
  categoryId?: string;
  courseId?: string;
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
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [selectedCatId, setSelectedCatId] = useState<string>(data.categoryId || "");
  const [showManualOverride, setShowManualOverride] = useState(false);

  // Load all course categories on mount
  useEffect(() => {
    let cancelled = false;
    async function loadCats() {
      try {
        const res = await adminCategories.list({ pageSize: 100 });
        if (!cancelled) {
          setCategories(res.items || []);
          setLoadingCategories(false);
        }
      } catch {
        if (!cancelled) setLoadingCategories(false);
      }
    }
    void loadCats();
    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch courses when selected category changes
  useEffect(() => {
    let cancelled = false;
    async function loadCourses() {
      if (!selectedCatId) {
        setCourses([]);
        setLoadingCourses(false);
        return;
      }
      try {
        const res = await adminCourses.list({ categoryId: selectedCatId, pageSize: 200 });
        if (!cancelled) {
          setCourses(res.items || []);
          setLoadingCourses(false);
        }
      } catch {
        if (!cancelled) {
          setCourses([]);
          setLoadingCourses(false);
        }
      }
    }
    void loadCourses();
    return () => {
      cancelled = true;
    };
  }, [selectedCatId]);

  const selectedCategory = useMemo(() => {
    return categories.find((c) => c.id === selectedCatId) ?? null;
  }, [categories, selectedCatId]);

  function handleCategoryChange(catId: string) {
    setSelectedCatId(catId);
  }

  function handleCourseSelect(courseId: string) {
    if (!courseId) return;
    const course = courses.find((c) => c.id === courseId);
    if (!course) return;

    const cat = selectedCategory;
    const catSlug = (cat?.slug as string) || "courses";
    const courseSlug = (course.slug as string) || "";
    const shortDesc =
      (course.shortDescription as string) ||
      (course.description as string) ||
      "";
    const thumb =
      (course.featuredImageUrl as string) ||
      (course.thumbnailUrl as string) ||
      "";
    const eyebrow = (course.heroBadge as string) || "Recommended Certification";

    onChange({
      ...data,
      categoryId: selectedCatId,
      courseId: course.id,
      title: course.title,
      eyebrow: eyebrow || "Recommended next step",
      description: shortDesc,
      image: thumb,
      imageAlt: course.title,
      ctaLabel: "Explore course",
      ctaHref: `/${catSlug}/${courseSlug}`,
    });
  }

  function handleClear() {
    setSelectedCatId("");
    setCourses([]);
    onChange({ ...EMPTY_COURSE_CTA });
  }

  function set<K extends keyof CourseCtaJson>(key: K, next: CourseCtaJson[K]) {
    onChange({ ...data, [key]: next });
  }

  const hasSelectedCourse = Boolean(data.title || data.image);

  return (
    <div className="space-y-5">
      {/* Category and Course Pickers */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4.5 sm:p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
          <Sparkles className="size-4 text-primary-600" />
          <span>Select Dynamic Course</span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            label="1. Select Category"
            hint={loadingCategories ? "Loading categories..." : "Choose a course category"}
          >
            <Select
              disabled={disabled || loadingCategories}
              value={selectedCatId}
              onChange={(e) => handleCategoryChange(e.target.value)}
            >
              <option value="">-- Choose Category --</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {(c.name as string) || (c.label as string) || (c.title as string) || c.slug}
                </option>
              ))}
            </Select>
          </Field>

          <Field
            label="2. Select Course"
            hint={
              !selectedCatId
                ? "Select category first"
                : loadingCourses
                  ? "Loading courses..."
                  : `${courses.length} courses found`
            }
          >
            <Select
              disabled={disabled || !selectedCatId || loadingCourses}
              value={data.courseId || ""}
              onChange={(e) => handleCourseSelect(e.target.value)}
            >
              <option value="">
                {!selectedCatId
                  ? "Select a category first..."
                  : loadingCourses
                    ? "Loading..."
                    : courses.length === 0
                      ? "No courses in this category"
                      : "-- Choose a Course --"}
              </option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        {hasSelectedCourse && (
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={handleClear}
              disabled={disabled}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700 hover:underline"
            >
              <Trash2 className="size-3.5" /> Clear selected course
            </button>
          </div>
        )}
      </div>

      {/* Live Preview Card */}
      {hasSelectedCourse && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
            <span>Live Sidebar Card Preview</span>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
              Active on Article Sidebar
            </span>
          </div>

          <aside className="overflow-hidden rounded-2xl border border-slate-200 bg-[#F7F8FA] shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="h-1 w-full bg-[#E8A317]" aria-hidden />
            <div className="flex flex-col gap-3.5 p-5">
              {data.eyebrow ? (
                <p className="text-[11px] font-bold tracking-[0.08em] text-[#A07831] uppercase">
                  {data.eyebrow}
                </p>
              ) : null}

              <div className="flex items-start gap-3.5">
                {data.image ? (
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-white ring-1 ring-slate-200/80">
                    <Image
                      src={data.image}
                      alt={data.imageAlt || data.title}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex size-16 shrink-0 items-center justify-center rounded-lg bg-slate-200 text-xs font-bold text-slate-500">
                    No Image
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <h4 className="font-heading text-base leading-snug font-bold text-[#0A1751]">
                    {data.title || "Course Title"}
                  </h4>
                  {data.description ? (
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                      {data.description}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="mt-1 flex items-center justify-between gap-2 rounded-xl bg-[#0A1751] px-4 py-3 text-xs font-bold text-white shadow-xs">
                <span>{data.ctaLabel || "Explore course"}</span>
                <ArrowRight className="size-3.5" strokeWidth={2.5} />
              </div>
              <p className="truncate text-[11px] text-slate-400">
                Link: <span className="font-mono text-slate-600">{data.ctaHref || "/courses"}</span>
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* Manual Customization Accordion */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <button
          type="button"
          onClick={() => setShowManualOverride((prev) => !prev)}
          className="flex w-full cursor-pointer items-center justify-between p-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <span>Advanced / Manual Text & Thumbnail Customization</span>
          {showManualOverride ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
        </button>

        {showManualOverride && (
          <div className="border-t border-slate-200 p-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Eyebrow" hint='e.g. "Recommended next step"'>
              <Input value={data.eyebrow} disabled={disabled} onChange={(e) => set("eyebrow", e.target.value)} />
            </Field>
            <Field label="Course title">
              <Input value={data.title} disabled={disabled} onChange={(e) => set("title", e.target.value)} />
            </Field>
            <Field label="Description (Clamped to 2 lines on page)" className="sm:col-span-2">
              <Textarea rows={2} value={data.description} disabled={disabled} onChange={(e) => set("description", e.target.value)} />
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
                folder="courses"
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
        )}
      </div>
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
