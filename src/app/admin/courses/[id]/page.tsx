"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  adminCourses,
  adminCategories,
  type AdminCourse,
  type AdminCategory,
  type ContentStatus,
} from "@/lib/admin-api";
import { Button, Card, Field, Input, PageHeader, Select, Spinner, Textarea } from "@/components/admin/ui";
import { ContentActions } from "@/components/admin/ContentActions";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import { PdfMediaListField, type CoursePdfItem } from "@/components/admin/PdfMediaListField";
import { IconPickerField } from "@/components/admin/IconPickerField";
import { SeoPanel } from "@/components/admin/SeoPanel";
import {
  AboutItemsEditor,
  CourseInfoItemsEditor,
  CurriculumModulesEditor,
  ExamGuideEditor,
  FaqsEditor,
  GlanceRowsEditor,
  HighlightItemsEditor,
  ObjectivesEditor,
  OfferBatchesEditor,
  UpcomingBatchEditor,
  OverviewFeaturesEditor,
  PricingFeaturesEditor,
  StringListEditor,
  TestFieldsEditor,
  TrustLogosEditor,
  TrustStatsEditor,
} from "@/components/admin/CourseStructuredFields";
import {
  emptyCourseCmsPayload,
  parseCourseCmsPayload,
  type CourseCmsPayload,
} from "@/data/courseCmsPayload";
import {
  DEFAULT_COURSE_LISTING_CARD,
  type CourseListingCard,
} from "@/data/courseListingCard";
import {
  COURSE_HERO_ADMIN_SECTIONS,
  courseTitleGap,
  type CourseHeroAdminSectionId,
  type CourseHeroCms,
} from "@/data/courseHeroCms";
import type { CoursePageContent } from "@/data/courseContentBySlug";
import type { CourseOffer } from "@/data/courseOffers";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { bustCmsCache } from "@/lib/cms-revalidate";

type TabKey =
  | "identity"
  | "hero"
  | "highlights"
  | "overview"
  | "curriculum"
  | "batches"
  | "about"
  | "objectives"
  | "exam"
  | "test"
  | "faq"
  | "cta"
  | "seo";

const TABS: { key: TabKey; label: string }[] = [
  { key: "identity", label: "Identity" },
  { key: "hero", label: "Hero" },
  { key: "highlights", label: "Highlights" },
  { key: "overview", label: "Overview" },
  { key: "curriculum", label: "Course Curriculum" },
  { key: "batches", label: "Batch Schedule" },
  { key: "about", label: "About Certification" },
  { key: "objectives", label: "Learning Objectives" },
  { key: "exam", label: "Exam Guide" },
  { key: "test", label: "Practice Test" },
  { key: "faq", label: "FAQs" },
  { key: "cta", label: "Next Step CTA" },
  { key: "seo", label: "SEO" },
];

const PAGE_CATEGORIES: CoursePageContent["category"][] = ["safe", "pmi", "kanban", "agile"];

function categoryFromSlug(slug?: string | null): CoursePageContent["category"] {
  if (slug && PAGE_CATEGORIES.includes(slug as CoursePageContent["category"])) {
    return slug as CoursePageContent["category"];
  }
  return "safe";
}

function toNum(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function asCoursePdfs(value: unknown): CoursePdfItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((v): v is Record<string, unknown> => Boolean(v) && typeof v === "object")
    .map((v, i) => ({
      id: typeof v.id === "string" ? v.id : "",
      url: typeof v.url === "string" ? v.url : "",
      label: typeof v.label === "string" && v.label ? v.label : `PDF ${i + 1}`,
    }))
    .filter((p) => p.id)
    .slice(0, 10);
}

const EMPTY: Partial<AdminCourse> = {
  title: "",
  slug: "",
  categoryId: "",
  status: "DRAFT",
  contentJson: emptyCourseCmsPayload(""),
};

function readCms(item: Partial<AdminCourse>): CourseCmsPayload {
  return parseCourseCmsPayload(item.contentJson, (item.slug as string) || "");
}

export default function AdminCourseEditorPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const isNew = params.id === "new";

  const [tab, setTab] = useState<TabKey>("identity");
  const [heroSection, setHeroSection] = useState<CourseHeroAdminSectionId>("left");
  const [item, setItem] = useState<Partial<AdminCourse>>(EMPTY);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminCategories
      .list({ page: 1, pageSize: 200 })
      .then((res) => setCategories(res.items))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (isNew) return;
    let cancelled = false;
    adminCourses
      .get(params.id)
      .then((data) => {
        if (cancelled) return;
        // Merge DB contentJson onto the static catalog so every section field is filled
        // for the 9 known courses (empty CMS fields never wipe static copy).
        const cms = parseCourseCmsPayload(data.contentJson, data.slug || "");
        setItem({
          ...data,
          price: toNum(data.price) ?? cms.offer.price,
          originalPrice: toNum(data.originalPrice) ?? cms.offer.originalPrice,
          rating: toNum(data.rating),
          contentJson: cms,
          brochurePdfs: asCoursePdfs(data.brochurePdfs),
          curriculumPdfs: asCoursePdfs(data.curriculumPdfs),
          brochureMediaIds: Array.isArray(data.brochureMediaIds) ? data.brochureMediaIds : asCoursePdfs(data.brochurePdfs).map((p) => p.id),
          curriculumMediaIds: Array.isArray(data.curriculumMediaIds)
            ? data.curriculumMediaIds
            : asCoursePdfs(data.curriculumPdfs).map((p) => p.id),
        });
      })
      .catch((err) => !cancelled && toast.error(errorMessage(err, "Could not load course.")))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id, isNew]);

  function setCms(updater: (cms: CourseCmsPayload) => CourseCmsPayload) {
    setItem((prev) => {
      const base = readCms(prev);
      return { ...prev, contentJson: updater(base) };
    });
  }

  function patchPage(patch: Partial<CoursePageContent>) {
    setCms((cms) => ({ ...cms, page: { ...cms.page, ...patch } }));
  }

  function patchOffer(patch: Partial<CourseOffer>) {
    setCms((cms) => ({ ...cms, offer: { ...cms.offer, ...patch } }));
  }

  function patchHero(patch: Partial<CourseHeroCms>) {
    setCms((cms) => ({ ...cms, hero: { ...cms.hero, ...patch } }));
  }

  function patchHeroPricing(patch: Partial<CourseHeroCms["pricingCard"]>) {
    setCms((cms) => ({
      ...cms,
      hero: { ...cms.hero, pricingCard: { ...cms.hero.pricingCard, ...patch } },
    }));
  }

  function patchListingCard(patch: Partial<CourseListingCard>) {
    setCms((cms) => ({
      ...cms,
      listingCard: {
        ...cms.listingCard,
        ...patch,
        assured: { ...cms.listingCard.assured, ...(patch.assured ?? {}) },
        date: { ...cms.listingCard.date, ...(patch.date ?? {}) },
        bonus: { ...cms.listingCard.bonus, ...(patch.bonus ?? {}) },
        duration: { ...cms.listingCard.duration, ...(patch.duration ?? {}) },
      },
    }));
  }

  function syncPrice(price: number | null, originalPrice: number | null) {
    setItem((prev) => {
      const cms = readCms(prev);
      return {
        ...prev,
        price,
        originalPrice,
        contentJson: {
          ...cms,
          offer: {
            ...cms.offer,
            price: price ?? cms.offer.price,
            originalPrice: originalPrice ?? cms.offer.originalPrice,
          },
        },
      };
    });
  }

  async function handleSave() {
    if (!item.title || !item.categoryId) {
      toast.error("Title and category are required.");
      setTab("identity");
      return;
    }
    const brochurePdfs = asCoursePdfs(item.brochurePdfs);
    const curriculumPdfs = asCoursePdfs(item.curriculumPdfs);
    if (brochurePdfs.length === 0 || curriculumPdfs.length === 0) {
      toast.error("Add at least one brochure PDF and one curriculum PDF in Identity.");
      setTab("identity");
      return;
    }
    setSaving(true);
    try {
      const cms = readCms(item);
      const selectedCategory = categories.find((c) => c.id === item.categoryId);
      const pageCategory = categoryFromSlug(selectedCategory?.slug);
      const contentJson: CourseCmsPayload = {
        ...cms,
        page: {
          ...cms.page,
          title: String(item.title),
          shortTitle: cms.page.shortTitle || String(item.title),
          slug: String(item.slug || cms.page.slug || ""),
          duration: cms.page.duration,
          category: pageCategory,
          isSafe: typeof cms.page.isSafe === "boolean" ? cms.page.isSafe : pageCategory === "safe",
        },
        offer: {
          ...cms.offer,
          price: toNum(item.price) ?? cms.offer.price,
          originalPrice: toNum(item.originalPrice) ?? cms.offer.originalPrice,
        },
        hero: cms.hero,
        // Explicit — must persist Identity listing-card icons/labels (stars, bonus, etc.).
        listingCard: cms.listingCard,
        certificateImage: cms.certificateImage,
        certificateImageAlt: cms.certificateImageAlt,
        certificateCtaLabel: cms.certificateCtaLabel,
        certificateShareTitle: cms.certificateShareTitle,
        certificateShareMessage: cms.certificateShareMessage,
        seoDescription: cms.seoDescription,
      };

      const payload = {
        title: item.title,
        slug: item.slug || undefined,
        categoryId: item.categoryId,
        shortDescription: (item.shortDescription as string | null | undefined) ?? null,
        trainingDuration: (item.trainingDuration as string | null | undefined) ?? null,
        price: toNum(item.price),
        originalPrice: toNum(item.originalPrice),
        rating: toNum(item.rating),
        status: item.status,
        contentJson,
        brochureMediaIds: brochurePdfs.map((p) => p.id),
        curriculumMediaIds: curriculumPdfs.map((p) => p.id),
      };

      if (isNew) {
        const created = await adminCourses.create(payload);
        bustCmsCache();
        toast.success("Course created.");
        router.replace(`/admin/courses/${created.id}`);
      } else {
        const updated = await adminCourses.update(item.id as string, {
          ...payload,
          version: item.version as number,
        });
        const nextCms = parseCourseCmsPayload(updated.contentJson, updated.slug || "");
        setItem({
          ...updated,
          price: toNum(updated.price) ?? nextCms.offer.price,
          originalPrice: toNum(updated.originalPrice) ?? nextCms.offer.originalPrice,
          rating: toNum(updated.rating),
          contentJson: nextCms,
          brochurePdfs: asCoursePdfs(updated.brochurePdfs),
          curriculumPdfs: asCoursePdfs(updated.curriculumPdfs),
        });
        bustCmsCache();
        toast.success("Saved.");
      }
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  const cms = readCms(item);
  const categorySlug = categories.find((c) => c.id === item.categoryId)?.slug ?? "";
  const publicPath = item.slug ? `/${categorySlug}/${item.slug}` : undefined;

  return (
    <div>
      <PageHeader
        title={isNew ? "New Course" : (item.title as string) || "Course"}
        description={isNew ? undefined : publicPath}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {!isNew && item.id ? (
              <ContentActions
                item={item as AdminCourse}
                client={adminCourses}
                canManage={canManage}
                onChange={(next) => {
                  const nextCms = parseCourseCmsPayload(next.contentJson, next.slug || "");
                  setItem({
                    ...next,
                    price: toNum(next.price) ?? nextCms.offer.price,
                    originalPrice: toNum(next.originalPrice) ?? nextCms.offer.originalPrice,
                    rating: toNum(next.rating),
                    contentJson: nextCms,
                  });
                }}
                onDeleted={() => router.push("/admin/courses")}
              />
            ) : null}
            {canManage ? (
              <Button loading={saving} onClick={handleSave}>
                {isNew ? "Create course" : "Save changes"}
              </Button>
            ) : null}
          </div>
        }
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
              tab === t.key ? "bg-primary-700 text-white" : "bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "identity" ? (
        <Card>
          <h3 className="font-heading text-sm font-bold text-slate-900">Identity</h3>
          <p className="mt-1 text-xs text-slate-500">Core course fields used in listings and the detail page header.</p>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Title" required className="sm:col-span-2">
              <Input
                value={(item.title as string) ?? ""}
                onChange={(e) => {
                  const title = e.target.value;
                  setItem((p) => ({ ...p, title }));
                  patchPage({ title, shortTitle: title });
                }}
                disabled={!canManage}
              />
            </Field>
            <Field label="Slug" hint="Leave blank to auto-generate.">
              <Input
                value={(item.slug as string) ?? ""}
                onChange={(e) => {
                  const slug = e.target.value;
                  setItem((p) => ({ ...p, slug }));
                  patchPage({ slug });
                }}
                disabled={!canManage}
              />
            </Field>
            <Field label="Category" required hint="Every course must belong to a category.">
              <Select
                value={(item.categoryId as string) ?? ""}
                onChange={(e) => {
                  const categoryId = e.target.value;
                  const cat = categories.find((c) => c.id === categoryId);
                  const pageCategory = categoryFromSlug(cat?.slug);
                  setItem((p) => ({ ...p, categoryId }));
                  patchPage({ category: pageCategory, isSafe: pageCategory === "safe" });
                }}
                disabled={!canManage}
                required
              >
                <option value="">Select…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Status">
              <Select
                value={(item.status as string) ?? "DRAFT"}
                onChange={(e) => setItem((p) => ({ ...p, status: e.target.value as ContentStatus }))}
                disabled={!canManage}
              >
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </Select>
            </Field>
            <Field
              label="Training duration (fallback)"
              hint="Used only if Highlights → At a Glance has no “duration” row."
            >
              <Input
                value={(item.trainingDuration as string) ?? ""}
                onChange={(e) => setItem((p) => ({ ...p, trainingDuration: e.target.value }))}
                disabled={!canManage}
                placeholder="e.g. 2 Days Training"
              />
            </Field>
            <Field label="Rating" hint="0.0 – 5.0 — controls how many stars show on the card">
              <Input
                type="number"
                step="0.1"
                min="0"
                max="5"
                value={toNum(item.rating) ?? ""}
                onChange={(e) =>
                  setItem((p) => ({
                    ...p,
                    rating: e.target.value === "" ? null : Number(e.target.value),
                  }))
                }
                disabled={!canManage}
              />
            </Field>
          </div>

          <div className="mt-8 border-t border-slate-200 pt-6">
            <h4 className="font-heading text-sm font-bold text-slate-900">Downloadable PDFs</h4>
            <p className="mt-1 text-xs text-slate-500">
              Required for brochure and curriculum lead forms. When a learner submits details, these files are emailed
              to them automatically. Max 10 PDFs each.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-2">
              <PdfMediaListField
                label="Course brochure PDFs"
                hint="Used by “Download Course Brochure” on the course hero."
                required
                disabled={!canManage}
                folder="courses"
                value={asCoursePdfs(item.brochurePdfs)}
                onChange={(next) =>
                  setItem((p) => ({
                    ...p,
                    brochurePdfs: next,
                    brochureMediaIds: next.map((f) => f.id),
                  }))
                }
              />
              <PdfMediaListField
                label="Curriculum PDFs"
                hint="Used by “Download Curriculum” on glance, curriculum, and batches."
                required
                disabled={!canManage}
                folder="courses"
                value={asCoursePdfs(item.curriculumPdfs)}
                onChange={(next) =>
                  setItem((p) => ({
                    ...p,
                    curriculumPdfs: next,
                    curriculumMediaIds: next.map((f) => f.id),
                  }))
                }
              />
            </div>
          </div>

          <div className="mt-8 border-t border-slate-200 pt-6">
            <h4 className="font-heading text-sm font-bold text-slate-900">Listing card details</h4>
            <p className="mt-1 text-xs text-slate-500">
              Icons + labels for home, category, and “Explore courses” cards. Same icon picker as categories.
              Course duration text comes from Highlights → At a Glance (row id{" "}
              <code className="rounded bg-slate-100 px-1">duration</code>).
            </p>

            <div className="mt-4 space-y-5">
              <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:grid-cols-2">
                <IconPickerField
                  label="Assured results icon"
                  value={cms.listingCard.assured.icon}
                  disabled={!canManage}
                  onChange={(icon) =>
                    patchListingCard({
                      assured: {
                        ...cms.listingCard.assured,
                        icon: icon || DEFAULT_COURSE_LISTING_CARD.assured.icon,
                      },
                    })
                  }
                />
                <Field label="Assured results label">
                  <Input
                    value={cms.listingCard.assured.label}
                    disabled={!canManage}
                    placeholder={DEFAULT_COURSE_LISTING_CARD.assured.label}
                    onChange={(e) =>
                      patchListingCard({
                        assured: { ...cms.listingCard.assured, label: e.target.value },
                      })
                    }
                  />
                </Field>
              </div>

              <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:grid-cols-2">
                <IconPickerField
                  label="Date icon"
                  value={cms.listingCard.date.icon}
                  disabled={!canManage}
                  onChange={(icon) =>
                    patchListingCard({
                      date: {
                        ...cms.listingCard.date,
                        icon: icon || DEFAULT_COURSE_LISTING_CARD.date.icon,
                      },
                    })
                  }
                />
                <Field
                  label="Date label"
                  hint="Leave blank to auto-use the next batch start date."
                >
                  <Input
                    value={cms.listingCard.date.label}
                    disabled={!canManage}
                    placeholder="e.g. 11 August 2026"
                    onChange={(e) =>
                      patchListingCard({
                        date: { ...cms.listingCard.date, label: e.target.value },
                      })
                    }
                  />
                </Field>
              </div>

              <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:grid-cols-2">
                <IconPickerField
                  label="Bonus icon"
                  value={cms.listingCard.bonus.icon}
                  disabled={!canManage}
                  onChange={(icon) =>
                    patchListingCard({
                      bonus: {
                        ...cms.listingCard.bonus,
                        icon: icon || DEFAULT_COURSE_LISTING_CARD.bonus.icon,
                      },
                    })
                  }
                />
                <Field label="Bonus label">
                  <Input
                    value={cms.listingCard.bonus.label}
                    disabled={!canManage}
                    placeholder={DEFAULT_COURSE_LISTING_CARD.bonus.label}
                    onChange={(e) =>
                      patchListingCard({
                        bonus: { ...cms.listingCard.bonus, label: e.target.value },
                      })
                    }
                  />
                </Field>
              </div>

              <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:grid-cols-2">
                <IconPickerField
                  label="Duration icon"
                  value={cms.listingCard.duration.icon}
                  disabled={!canManage}
                  onChange={(icon) =>
                    patchListingCard({
                      duration: {
                        ...cms.listingCard.duration,
                        icon: icon || DEFAULT_COURSE_LISTING_CARD.duration.icon,
                      },
                    })
                  }
                />
                <Field
                  label="Duration text"
                  hint="Auto from Highlights → At a Glance. Edit that row to change the card text."
                >
                  <Input
                    value={
                      cms.page.glanceRows.find((r) => r.id === "duration")?.value ||
                      (item.trainingDuration as string) ||
                      ""
                    }
                    disabled
                    placeholder="Set in Highlights → At a Glance"
                  />
                </Field>
              </div>

              <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:grid-cols-2">
                <IconPickerField
                  label="Star icon"
                  value={cms.listingCard.starIcon}
                  disabled={!canManage}
                  onChange={(icon) =>
                    patchListingCard({
                      starIcon: icon || DEFAULT_COURSE_LISTING_CARD.starIcon,
                    })
                  }
                />
                <p className="self-center text-xs text-slate-500">
                  Star count still comes from the Rating field above. Click{" "}
                  <strong>Save changes</strong> after picking an icon — then refresh the public page.
                </p>
              </div>
            </div>
          </div>
        </Card>
      ) : null}

      {tab === "hero" ? (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {COURSE_HERO_ADMIN_SECTIONS.map((section) => (
              <button
                key={section.id}
                type="button"
                onClick={() => setHeroSection(section.id)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                  heroSection === section.id
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
                }`}
                title={section.hint}
              >
                {section.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500">
            {COURSE_HERO_ADMIN_SECTIONS.find((s) => s.id === heroSection)?.hint}
          </p>

          {heroSection === "left" ? (
            <Card>
            <h3 className="font-heading text-sm font-bold text-slate-900">Hero — left content</h3>
            <p className="mt-1 text-xs text-slate-500">
              Matches <code className="rounded bg-slate-100 px-1">CourseHeroContent</code>: badge, title, description,
              info grid, CTAs, bullets.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Badge" className="sm:col-span-2">
                <Input value={cms.page.badge} disabled={!canManage} onChange={(e) => patchPage({ badge: e.target.value })} />
              </Field>
              <Field label="Title before highlight" hint="Plain text before the colored part. Spaces are added automatically.">
                <Input value={cms.page.titleBefore} disabled={!canManage} onChange={(e) => patchPage({ titleBefore: e.target.value })} />
              </Field>
              <Field label="Title highlight" hint="Colored words — put brackets here if they should be highlighted, e.g. (ICP-ACC).">
                <Input value={cms.page.titleHighlight} disabled={!canManage} onChange={(e) => patchPage({ titleHighlight: e.target.value })} />
              </Field>
              <Field label="Title after highlight" className="sm:col-span-2" hint="Plain text after the colored part.">
                <Input value={cms.page.titleAfter} disabled={!canManage} onChange={(e) => patchPage({ titleAfter: e.target.value })} />
              </Field>
              <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Live title preview</p>
                <p className="mt-1 font-heading text-lg font-bold text-[#001533]">
                  {cms.page.titleBefore}
                  {courseTitleGap(cms.page.titleBefore, cms.page.titleHighlight)}
                  <span className="bg-clip-text text-transparent" style={{ backgroundImage: "linear-gradient(90deg, #8A3FFC 0%, #E52E71 100%)" }}>
                    {cms.page.titleHighlight}
                  </span>
                  {courseTitleGap(cms.page.titleHighlight, cms.page.titleAfter)}
                  {cms.page.titleAfter}
                </p>
              </div>
              <Field label="Description" className="sm:col-span-2">
                <Textarea value={cms.page.description} disabled={!canManage} onChange={(e) => patchPage({ description: e.target.value })} />
              </Field>
              <Field label="Duration (syncs into info grid)">
                <Input
                  value={cms.page.duration}
                  disabled={!canManage}
                  onChange={(e) => {
                    const duration = e.target.value;
                    patchPage({ duration });
                    patchHero({
                      infoItems: cms.hero.infoItems.map((it) =>
                        it.id === "duration" ? { ...it, value: duration } : it,
                      ),
                    });
                  }}
                />
              </Field>
              <Field label="Credential (syncs into info grid)">
                <Input
                  value={cms.page.credential}
                  disabled={!canManage}
                  onChange={(e) => {
                    const credential = e.target.value;
                    patchPage({ credential });
                    patchHero({
                      infoItems: cms.hero.infoItems.map((it) =>
                        it.id === "credential" ? { ...it, value: credential } : it,
                      ),
                    });
                  }}
                />
              </Field>
              <div className="sm:col-span-2">
                <CourseInfoItemsEditor
                  value={cms.hero.infoItems}
                  disabled={!canManage}
                  onChange={(infoItems) => patchHero({ infoItems })}
                />
              </div>
              <Field label="Primary CTA label">
                <Input
                  value={cms.hero.primaryCta.label}
                  disabled={!canManage}
                  onChange={(e) => patchHero({ primaryCta: { ...cms.hero.primaryCta, label: e.target.value } })}
                />
              </Field>
              <Field label="Primary CTA href">
                <Input
                  value={cms.hero.primaryCta.href}
                  disabled={!canManage}
                  onChange={(e) => patchHero({ primaryCta: { ...cms.hero.primaryCta, href: e.target.value } })}
                />
              </Field>
              <Field label="Brochure button label" className="sm:col-span-2">
                <Input
                  value={cms.hero.secondaryCta.label}
                  disabled={!canManage}
                  onChange={(e) => patchHero({ secondaryCta: { ...cms.hero.secondaryCta, label: e.target.value } })}
                />
              </Field>
              <div className="sm:col-span-2">
                <StringListEditor
                  label="Hero bullets"
                  value={cms.page.heroBullets}
                  disabled={!canManage}
                  placeholder="Bullet text…"
                  onChange={(heroBullets) => patchPage({ heroBullets })}
                />
              </div>
            </div>
          </Card>
          ) : null}

          {heroSection === "pricing" ? (
            <Card>
            <h3 className="font-heading text-sm font-bold text-slate-900">Hero — pricing card (right)</h3>
            <p className="mt-1 text-xs text-slate-500">
              <code className="rounded bg-slate-100 px-1">CoursePricingCard</code> — image, price, and fee chrome. Not the
              inquiry form.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Price (₹)">
                <Input
                  type="number"
                  value={toNum(item.price) ?? cms.offer.price ?? ""}
                  disabled={!canManage}
                  onChange={(e) => {
                    const price = e.target.value === "" ? null : Number(e.target.value);
                    syncPrice(price, toNum(item.originalPrice) ?? cms.offer.originalPrice);
                  }}
                />
              </Field>
              <Field
                label="Compare price (₹)"
                hint="Struck-through price on listing cards. Leave blank or ≤ sale price to hide."
              >
                <Input
                  type="number"
                  value={toNum(item.originalPrice) ?? cms.offer.originalPrice ?? ""}
                  disabled={!canManage}
                  onChange={(e) => {
                    const originalPrice = e.target.value === "" ? null : Number(e.target.value);
                    syncPrice(toNum(item.price) ?? cms.offer.price, originalPrice);
                  }}
                />
              </Field>
              <Field label="Exam fee badge">
                <Input
                  value={cms.offer.examFeeBadge}
                  disabled={!canManage}
                  onChange={(e) => patchOffer({ examFeeBadge: e.target.value })}
                />
              </Field>
              <div className="sm:col-span-2">
                <MediaPickerField
                  label="Pricing card image"
                  folder="courses"
                  value={
                    cms.hero.pricingCard.image
                      ? { id: cms.hero.pricingCard.image, url: cms.hero.pricingCard.image }
                      : null
                  }
                  onChange={(asset) => patchHeroPricing({ image: asset?.url ?? "/images/course-detail/hero.jpg" })}
                />
              </div>
              <Field label="Image alt" className="sm:col-span-2">
                <Input
                  value={cms.hero.pricingCard.imageAlt}
                  disabled={!canManage}
                  onChange={(e) => patchHeroPricing({ imageAlt: e.target.value })}
                />
              </Field>
              <Field label="Live badge">
                <Input
                  value={cms.hero.pricingCard.liveBadge}
                  disabled={!canManage}
                  onChange={(e) => patchHeroPricing({ liveBadge: e.target.value })}
                />
              </Field>
              <Field label="Fee label">
                <Input
                  value={cms.hero.pricingCard.feeLabel}
                  disabled={!canManage}
                  onChange={(e) => patchHeroPricing({ feeLabel: e.target.value })}
                />
              </Field>
              <Field label="Card CTA label">
                <Input
                  value={cms.hero.pricingCard.ctaLabel}
                  disabled={!canManage}
                  onChange={(e) => patchHeroPricing({ ctaLabel: e.target.value })}
                />
              </Field>
              <Field label="Card CTA href">
                <Input
                  value={cms.hero.pricingCard.ctaHref}
                  disabled={!canManage}
                  onChange={(e) => patchHeroPricing({ ctaHref: e.target.value })}
                />
              </Field>
              <Field label="No prerequisites label">
                <Input
                  value={cms.hero.pricingCard.noPrereqLabel}
                  disabled={!canManage}
                  onChange={(e) => patchHeroPricing({ noPrereqLabel: e.target.value })}
                />
              </Field>
              <Field label="Advisor label">
                <Input
                  value={cms.hero.pricingCard.advisorLabel}
                  disabled={!canManage}
                  onChange={(e) => patchHeroPricing({ advisorLabel: e.target.value })}
                />
              </Field>
              <div className="sm:col-span-2">
                <PricingFeaturesEditor
                  value={cms.page.pricingFeatures}
                  disabled={!canManage}
                  onChange={(pricingFeatures) => patchPage({ pricingFeatures })}
                />
              </div>
            </div>
          </Card>
          ) : null}

          {heroSection === "trust" ? (
            <Card>
            <h3 className="font-heading text-sm font-bold text-slate-900">Hero — trust bar</h3>
            <p className="mt-1 text-xs text-slate-500">
              <code className="rounded bg-slate-100 px-1">CourseTrustBar</code>
            </p>
            <div className="mt-4 space-y-4">
              <TrustStatsEditor
                value={cms.hero.trustBar.stats}
                disabled={!canManage}
                onChange={(stats) => patchHero({ trustBar: { ...cms.hero.trustBar, stats } })}
              />
              <Field label="Trusted label">
                <Input
                  value={cms.hero.trustBar.trustedLabel}
                  disabled={!canManage}
                  onChange={(e) =>
                    patchHero({ trustBar: { ...cms.hero.trustBar, trustedLabel: e.target.value } })
                  }
                />
              </Field>
              <TrustLogosEditor
                value={cms.hero.trustBar.logos}
                disabled={!canManage}
                onChange={(logos) => patchHero({ trustBar: { ...cms.hero.trustBar, logos } })}
              />
            </div>
          </Card>
          ) : null}

          {heroSection === "guarantee" ? (
            <Card>
            <h3 className="font-heading text-sm font-bold text-slate-900">Hero — guarantee bar</h3>
            <p className="mt-1 text-xs text-slate-500">
              Left = refund guarantee · Middle = partner copy · Right = partner badge (SAFe / Scaled Agile text or image)
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Guarantee title" className="sm:col-span-2">
                <Input
                  value={cms.hero.guaranteeBar.guaranteeTitle}
                  disabled={!canManage}
                  onChange={(e) =>
                    patchHero({
                      guaranteeBar: { ...cms.hero.guaranteeBar, guaranteeTitle: e.target.value },
                    })
                  }
                />
              </Field>
              <Field label="Guarantee description" className="sm:col-span-2">
                <Textarea
                  value={cms.hero.guaranteeBar.guaranteeDescription}
                  disabled={!canManage}
                  onChange={(e) =>
                    patchHero({
                      guaranteeBar: { ...cms.hero.guaranteeBar, guaranteeDescription: e.target.value },
                    })
                  }
                />
              </Field>
              <Field label="Partner title (middle)">
                <Input
                  value={cms.hero.guaranteeBar.partnerTitle || cms.page.partnerTitle}
                  disabled={!canManage}
                  onChange={(e) => {
                    const partnerTitle = e.target.value;
                    patchPage({ partnerTitle });
                    patchHero({ guaranteeBar: { ...cms.hero.guaranteeBar, partnerTitle } });
                  }}
                />
              </Field>
              <Field label="Partner description (middle)">
                <Input
                  value={cms.hero.guaranteeBar.partnerDescription || cms.page.partnerDescription}
                  disabled={!canManage}
                  onChange={(e) => {
                    const partnerDescription = e.target.value;
                    patchPage({ partnerDescription });
                    patchHero({ guaranteeBar: { ...cms.hero.guaranteeBar, partnerDescription } });
                  }}
                />
              </Field>
              <Field label="Badge title (right)">
                <Input
                  value={cms.hero.guaranteeBar.badgeTitle}
                  disabled={!canManage}
                  placeholder="SAFe"
                  onChange={(e) =>
                    patchHero({
                      guaranteeBar: { ...cms.hero.guaranteeBar, badgeTitle: e.target.value },
                    })
                  }
                />
              </Field>
              <Field label="Badge eyebrow (right)">
                <Input
                  value={cms.hero.guaranteeBar.badgeEyebrow}
                  disabled={!canManage}
                  placeholder="Provided by"
                  onChange={(e) =>
                    patchHero({
                      guaranteeBar: { ...cms.hero.guaranteeBar, badgeEyebrow: e.target.value },
                    })
                  }
                />
              </Field>
              <Field label="Badge subtitle (right)" className="sm:col-span-2">
                <Input
                  value={cms.hero.guaranteeBar.badgeSubtitle}
                  disabled={!canManage}
                  placeholder="Scaled Agile"
                  onChange={(e) =>
                    patchHero({
                      guaranteeBar: { ...cms.hero.guaranteeBar, badgeSubtitle: e.target.value },
                    })
                  }
                />
              </Field>
              <div className="sm:col-span-2">
                <MediaPickerField
                  label="Partner badge image (optional — replaces text badge)"
                  folder="courses"
                  value={
                    cms.hero.guaranteeBar.partnerLogoImage
                      ? {
                          id: cms.hero.guaranteeBar.partnerLogoImage,
                          url: cms.hero.guaranteeBar.partnerLogoImage,
                        }
                      : null
                  }
                  onChange={(asset) =>
                    patchHero({
                      guaranteeBar: {
                        ...cms.hero.guaranteeBar,
                        partnerLogoImage: asset?.url || undefined,
                      },
                    })
                  }
                />
              </div>
            </div>
          </Card>
          ) : null}
        </div>
      ) : null}

      {tab === "curriculum" ? (
        <Card>
          <h3 className="font-heading text-sm font-bold text-slate-900">Course Curriculum</h3>
          <p className="mt-1 text-xs text-slate-500">
            Left-column curriculum accordion. Download button opens the shared curriculum lead form.
          </p>
          <div className="mt-4 space-y-4">
            <Field label="Curriculum title">
              <Input
                value={cms.page.curriculumTitle}
                disabled={!canManage}
                onChange={(e) => patchPage({ curriculumTitle: e.target.value })}
              />
            </Field>
            <Field label="Download button label">
              <Input
                value={cms.page.curriculumDownloadLabel}
                disabled={!canManage}
                onChange={(e) => patchPage({ curriculumDownloadLabel: e.target.value })}
              />
            </Field>
            <CurriculumModulesEditor
              value={cms.page.modules}
              disabled={!canManage}
              onChange={(modules) => patchPage({ modules })}
            />
          </div>
        </Card>
      ) : null}

      {tab === "highlights" ? (
        <div className="space-y-6">
          <Card>
            <h3 className="font-heading text-sm font-bold text-slate-900">Course Highlights</h3>
            <p className="mt-1 text-xs text-slate-500">
              Matches <code className="rounded bg-slate-100 px-1">CourseHighlightsSection</code>.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Section badge">
                <Input
                  value={cms.page.highlightBadge}
                  disabled={!canManage}
                  onChange={(e) => patchPage({ highlightBadge: e.target.value })}
                />
              </Field>
              <Field label="Section heading">
                <Input
                  value={cms.page.highlightHeading}
                  disabled={!canManage}
                  onChange={(e) => patchPage({ highlightHeading: e.target.value })}
                />
              </Field>
              <div className="sm:col-span-2">
                <HighlightItemsEditor
                  value={cms.page.highlightItems}
                  disabled={!canManage}
                  onChange={(highlightItems) => patchPage({ highlightItems })}
                />
              </div>
            </div>
          </Card>
          <Card>
            <h3 className="font-heading text-sm font-bold text-slate-900">At a Glance</h3>
            <p className="mt-1 text-xs text-slate-500">
              Matches <code className="rounded bg-slate-100 px-1">CourseGlanceCard</code>.
            </p>
            <div className="mt-4 space-y-4">
              <Field label="Glance title">
                <Input
                  value={cms.page.glanceTitle}
                  disabled={!canManage}
                  onChange={(e) => patchPage({ glanceTitle: e.target.value })}
                />
              </Field>
              <Field label="Download CTA label">
                <Input
                  value={cms.page.glanceCtaLabel}
                  disabled={!canManage}
                  onChange={(e) => patchPage({ glanceCtaLabel: e.target.value })}
                />
              </Field>
              <GlanceRowsEditor
                value={cms.page.glanceRows}
                disabled={!canManage}
                onChange={(glanceRows) => patchPage({ glanceRows })}
              />
            </div>
          </Card>
        </div>
      ) : null}

      {tab === "overview" ? (
        <div className="space-y-6">
          <Card>
            <h3 className="font-heading text-sm font-bold text-slate-900">Course Overview</h3>
            <p className="mt-1 text-xs text-slate-500">
              Matches <code className="rounded bg-slate-100 px-1">CourseOverviewBlock</code>.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Section badge">
                <Input
                  value={cms.page.overviewBadge}
                  disabled={!canManage}
                  onChange={(e) => patchPage({ overviewBadge: e.target.value })}
                />
              </Field>
              <Field label="Title">
                <Input
                  value={cms.page.overviewTitle}
                  disabled={!canManage}
                  onChange={(e) => patchPage({ overviewTitle: e.target.value })}
                />
              </Field>
              <Field label="Description" className="sm:col-span-2">
                <Textarea
                  value={cms.page.overviewDescription}
                  disabled={!canManage}
                  onChange={(e) => patchPage({ overviewDescription: e.target.value })}
                />
              </Field>
              <div className="sm:col-span-2">
                <OverviewFeaturesEditor
                  value={cms.page.overviewFeatures}
                  disabled={!canManage}
                  onChange={(overviewFeatures) => patchPage({ overviewFeatures })}
                />
              </div>
            </div>
          </Card>
          <Card>
            <h3 className="font-heading text-sm font-bold text-slate-900">Certificate card</h3>
            <p className="mt-1 text-xs text-slate-500">
              Matches <code className="rounded bg-slate-100 px-1">CourseCertificateCard</code>.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <MediaPickerField
                  label="Certificate image"
                  folder="courses"
                  value={
                    cms.certificateImage
                      ? { id: cms.certificateImage, url: cms.certificateImage }
                      : null
                  }
                  onChange={(asset) =>
                    setCms((prev) => ({
                      ...prev,
                      certificateImage: asset?.url ?? "/images/course-detail/certificate.png",
                    }))
                  }
                />
              </div>
              <Field label="Image alt" className="sm:col-span-2">
                <Input
                  value={cms.certificateImageAlt}
                  disabled={!canManage}
                  onChange={(e) => setCms((prev) => ({ ...prev, certificateImageAlt: e.target.value }))}
                />
              </Field>
              <Field label="CTA label">
                <Input
                  value={cms.certificateCtaLabel}
                  disabled={!canManage}
                  onChange={(e) => setCms((prev) => ({ ...prev, certificateCtaLabel: e.target.value }))}
                />
              </Field>
              <Field label="Share title">
                <Input
                  value={cms.certificateShareTitle}
                  disabled={!canManage}
                  onChange={(e) => setCms((prev) => ({ ...prev, certificateShareTitle: e.target.value }))}
                />
              </Field>
              <Field label="Share message" className="sm:col-span-2">
                <Textarea
                  value={cms.certificateShareMessage}
                  disabled={!canManage}
                  onChange={(e) => setCms((prev) => ({ ...prev, certificateShareMessage: e.target.value }))}
                />
              </Field>
            </div>
          </Card>
        </div>
      ) : null}

      {tab === "batches" ? (
        <div className="space-y-6">
          <Card>
            <h3 className="font-heading text-sm font-bold text-slate-900">Batch Schedule</h3>
            <p className="mt-1 text-xs text-slate-500">
              Same fields as the public left-column batch cards (`CourseBatchesBlock`).
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Section badge">
                <Input
                  value={cms.page.batchesBadge}
                  disabled={!canManage}
                  onChange={(e) => patchPage({ batchesBadge: e.target.value })}
                />
              </Field>
              <Field label="Section title">
                <Input
                  value={cms.page.batchesTitle}
                  disabled={!canManage}
                  onChange={(e) => patchPage({ batchesTitle: e.target.value })}
                />
              </Field>
              <div className="sm:col-span-2">
                <OfferBatchesEditor
                  value={cms.offer.batches}
                  disabled={!canManage}
                  defaultPrice={toNum(item.price) ?? cms.offer.price ?? 0}
                  defaultOriginalPrice={toNum(item.originalPrice) ?? cms.offer.originalPrice ?? 0}
                  onChange={(batches) => patchOffer({ batches })}
                />
              </div>
            </div>
          </Card>

          <Card>
            <h3 className="font-heading text-sm font-bold text-slate-900">Upcoming batch</h3>
            <p className="mt-1 text-xs text-slate-500">
              Sidebar card (`CourseBatchSummaryCard`). “View all Schedules” scrolls to this section.
            </p>
            <div className="mt-4">
              <UpcomingBatchEditor
                value={
                  cms.offer.upcomingBatch ?? {
                    title: "Upcoming batch",
                    timingBadge: cms.offer.batches[0]?.timingBadge ?? "Weekday",
                    dateRange: cms.offer.batches[0]?.dateRange ?? "",
                    timeRange: cms.offer.batches[0]?.timeRange ?? "",
                    modeLabel: cms.offer.batches[0]?.modeLabel ?? "Online Classroom",
                    batchTypeLabel: cms.offer.batches[0]?.batchTypeLabel ?? "Weekday Batch",
                    instructorName:
                      cms.offer.batches[0]?.trainerName ?? cms.offer.weekdayTrainer ?? "",
                    price: cms.offer.batches[0]?.price ?? cms.offer.price,
                    originalPrice: cms.offer.batches[0]?.originalPrice ?? cms.offer.originalPrice,
                    enrollLabel: "Enroll Now",
                    viewDatesLabel: "View all Schedules",
                  }
                }
                disabled={!canManage}
                onChange={(upcomingBatch) => patchOffer({ upcomingBatch })}
              />
            </div>
          </Card>
        </div>
      ) : null}

      {tab === "about" ? (
        <Card>
          <h3 className="font-heading text-sm font-bold text-slate-900">About Certification</h3>
          <p className="mt-1 text-xs text-slate-500">
            Matches <code className="rounded bg-slate-100 px-1">CourseAboutCertificationBlock</code>.
          </p>
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Section badge">
                <Input
                  value={cms.page.aboutBadge}
                  disabled={!canManage}
                  onChange={(e) => patchPage({ aboutBadge: e.target.value })}
                />
              </Field>
              <Field label="Section title">
                <Input
                  value={cms.page.aboutTitle}
                  disabled={!canManage}
                  onChange={(e) => patchPage({ aboutTitle: e.target.value })}
                />
              </Field>
            </div>
            <AboutItemsEditor
              value={cms.page.aboutItems}
              disabled={!canManage}
              onChange={(aboutItems) => patchPage({ aboutItems })}
            />
          </div>
        </Card>
      ) : null}

      {tab === "objectives" ? (
        <Card>
          <h3 className="font-heading text-sm font-bold text-slate-900">Learning Objectives</h3>
          <p className="mt-1 text-xs text-slate-500">
            Matches <code className="rounded bg-slate-100 px-1">CourseObjectivesBlock</code>.
          </p>
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Section badge">
                <Input
                  value={cms.page.objectivesBadge}
                  disabled={!canManage}
                  onChange={(e) => patchPage({ objectivesBadge: e.target.value })}
                />
              </Field>
              <Field label="Section title">
                <Input
                  value={cms.page.objectivesTitle}
                  disabled={!canManage}
                  onChange={(e) => patchPage({ objectivesTitle: e.target.value })}
                />
              </Field>
            </div>
            <ObjectivesEditor
              value={cms.page.objectives}
              disabled={!canManage}
              onChange={(objectives) => patchPage({ objectives })}
            />
          </div>
        </Card>
      ) : null}

      {tab === "exam" ? (
        <Card>
          <h3 className="font-heading text-sm font-bold text-slate-900">Exam Guide</h3>
          <p className="mt-1 text-xs text-slate-500">
            Matches <code className="rounded bg-slate-100 px-1">CourseExamGuideBlock</code> — badge, title,
            description, and stats.
          </p>
          <div className="mt-4">
            <ExamGuideEditor
              value={cms.page.examGuide}
              disabled={!canManage}
              onChange={(examGuide) => patchPage({ examGuide })}
            />
          </div>
        </Card>
      ) : null}

      {tab === "test" ? (
        <Card>
          <h3 className="font-heading text-sm font-bold text-slate-900">Practice Test</h3>
          <p className="mt-1 text-xs text-slate-500">
            Matches <code className="rounded bg-slate-100 px-1">CourseTestBlock</code>.
          </p>
          <div className="mt-4">
            <TestFieldsEditor
              value={cms.page.test}
              disabled={!canManage}
              onChange={(test) => patchPage({ test })}
            />
          </div>
        </Card>
      ) : null}

      {tab === "faq" ? (
        <Card>
          <h3 className="font-heading text-sm font-bold text-slate-900">FAQs</h3>
          <p className="mt-1 text-xs text-slate-500">
            Matches <code className="rounded bg-slate-100 px-1">CourseFaqBlock</code>.
          </p>
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Section badge">
                <Input
                  value={cms.page.faqBadge}
                  disabled={!canManage}
                  onChange={(e) => patchPage({ faqBadge: e.target.value })}
                />
              </Field>
              <Field label="Section title">
                <Input
                  value={cms.page.faqTitle}
                  disabled={!canManage}
                  onChange={(e) => patchPage({ faqTitle: e.target.value })}
                />
              </Field>
            </div>
            <FaqsEditor
              value={cms.page.faqs}
              disabled={!canManage}
              onChange={(faqs) => patchPage({ faqs })}
            />
          </div>
        </Card>
      ) : null}

      {tab === "cta" ? (
        <Card>
          <h3 className="font-heading text-sm font-bold text-slate-900">Next Step CTA</h3>
          <p className="mt-1 text-xs text-slate-500">
            Matches <code className="rounded bg-slate-100 px-1">CourseNextStepCta</code> — eyebrow, title parts,
            description, CTAs, and person image.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Eyebrow" className="sm:col-span-2">
              <Input
                value={cms.page.nextStepEyebrow}
                disabled={!canManage}
                onChange={(e) => patchPage({ nextStepEyebrow: e.target.value })}
              />
            </Field>
            <Field label="Title before highlight">
              <Input
                value={cms.page.nextStepTitleBefore}
                disabled={!canManage}
                onChange={(e) => patchPage({ nextStepTitleBefore: e.target.value })}
              />
            </Field>
            <Field label="Title highlight">
              <Input
                value={cms.page.nextStepHighlight}
                disabled={!canManage}
                onChange={(e) => patchPage({ nextStepHighlight: e.target.value })}
              />
            </Field>
            <Field label="Title after highlight" className="sm:col-span-2">
              <Input
                value={cms.page.nextStepTitleAfter}
                disabled={!canManage}
                onChange={(e) => patchPage({ nextStepTitleAfter: e.target.value })}
              />
            </Field>
            <Field label="Description" className="sm:col-span-2">
              <Textarea
                value={cms.page.nextStepDescription || cms.offer.nextStepDescription}
                disabled={!canManage}
                onChange={(e) => {
                  const nextStepDescription = e.target.value;
                  patchPage({ nextStepDescription });
                  patchOffer({ nextStepDescription });
                }}
              />
            </Field>
            <Field label="Primary CTA label">
              <Input
                value={cms.page.nextStepPrimaryLabel}
                disabled={!canManage}
                onChange={(e) => patchPage({ nextStepPrimaryLabel: e.target.value })}
              />
            </Field>
            <Field label="Primary CTA href">
              <Input
                value={cms.page.nextStepPrimaryHref}
                disabled={!canManage}
                onChange={(e) => patchPage({ nextStepPrimaryHref: e.target.value })}
              />
            </Field>
            <Field label="Secondary CTA label">
              <Input
                value={cms.page.nextStepSecondaryLabel}
                disabled={!canManage}
                onChange={(e) => patchPage({ nextStepSecondaryLabel: e.target.value })}
              />
            </Field>
            <Field label="Secondary CTA href">
              <Input
                value={cms.page.nextStepSecondaryHref}
                disabled={!canManage}
                onChange={(e) => patchPage({ nextStepSecondaryHref: e.target.value })}
              />
            </Field>
            <div className="sm:col-span-2">
              <MediaPickerField
                label="CTA person image"
                folder="courses"
                value={
                  cms.page.nextStepImage
                    ? { id: cms.page.nextStepImage, url: cms.page.nextStepImage }
                    : null
                }
                onChange={(asset) =>
                  patchPage({
                    nextStepImage:
                      asset?.url ??
                      "https://d8woh22woc6bf.cloudfront.net/courses/9a0c964c-2369-4fe2-8cf5-e776d3f4de41-original.webp",
                  })
                }
              />
            </div>
            <Field label="Image alt" className="sm:col-span-2">
              <Input
                value={cms.page.nextStepImageAlt}
                disabled={!canManage}
                onChange={(e) => patchPage({ nextStepImageAlt: e.target.value })}
              />
            </Field>
          </div>
        </Card>
      ) : null}

      {tab === "seo" ? (
        <SeoPanel
          entityType="Course"
          entityId={isNew ? null : ((item.id as string) ?? null)}
          pageHint="Applies to the public course page at /{category}/{slug} — search title, description, keywords, Open Graph, Twitter, robots, and optional JSON-LD."
        />
      ) : null}

      {canManage && tab !== "seo" ? (
        <div className="mt-6">
          <Button loading={saving} onClick={handleSave}>
            {isNew ? "Create course" : "Save changes"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
