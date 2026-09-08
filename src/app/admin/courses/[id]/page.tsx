"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  adminCourses,
  adminCategories,
  type AdminCourse,
  type AdminCategory,
  type ContentStatus,
} from "@/lib/admin-api";
import { Lock, Eye, Copy } from "lucide-react";
import { CourseUrlOtpModal } from "@/components/admin/CourseUrlOtpModal";
import {
  Button,
  Card,
  Field,
  Input,
  PageHeader,
  Select,
  Spinner,
  Textarea,
} from "@/components/admin/ui";
import { ContentActions } from "@/components/admin/ContentActions";
import { AdminDraftStatus } from "@/components/admin/AdminDraftStatus";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import {
  PdfMediaListField,
  type CoursePdfItem,
} from "@/components/admin/PdfMediaListField";
import { IconPickerField } from "@/components/admin/IconPickerField";
import { SeoPanel } from "@/components/admin/SeoPanel";
import {
  AboutItemsEditor,
  CourseInfoItemsEditor,
  CurriculumModulesEditor,
  ExamGuideEditor,
  FaqsEditor,
  GlanceRowsEditor,
  HeroMetricsEditor,
  HighlightItemsEditor,
  ObjectivesEditor,
  OfferBatchesEditor,
  OverviewFeaturesEditor,
  PartnerStripLogosEditor,
  PricingFeaturesEditor,
  SectionStatusToggle,
  StringListEditor,
  TestFieldsEditor,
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
  durationCredentialFromInfoItems,
  ensureHeroMetricsStats,
  syncDurationCredentialIntoInfoItems,
  type CourseHeroAdminSectionId,
  type CourseHeroCms,
} from "@/data/courseHeroCms";
import type {
  CoursePageContent,
  CourseSectionKey,
} from "@/data/courseContentBySlug";
import type { CourseOffer } from "@/data/courseOffers";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { bustCmsCache } from "@/lib/cms-revalidate";
import { COURSE_RATING_OPTIONS, snapCourseRating } from "@/lib/course-rating";
import {
  cleanDurationText,
  findGlanceDuration,
  resolveCourseDuration,
} from "@/data/courseDuration";
import { takeAdminDraftValue, writeAdminDraft } from "@/lib/admin-editor-draft";
import { readCourseDraft, clearCourseDraft } from "@/lib/admin-course-draft";
import { ensureAdminSession } from "@/lib/auth-session";
import { useAdminEditorDraft } from "@/hooks/useAdminEditorDraft";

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

/** Tabs with a draft/publish toggle — TabKey values match CourseSectionKey 1:1 for these 8. */
const SECTION_TAB_KEYS: CourseSectionKey[] = [
  "overview",
  "curriculum",
  "batches",
  "about",
  "objectives",
  "exam",
  "test",
  "faq",
];

function categoryFromSlug(slug?: string | null): string {
  const value = slug?.trim();
  return value || "safe";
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
    .filter(
      (v): v is Record<string, unknown> => Boolean(v) && typeof v === "object",
    )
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

function toSlug(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function AdminCourseEditorPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const isNew = params.id === "new";

  const [tab, setTab] = useState<TabKey>("identity");
  const [heroSection, setHeroSection] =
    useState<CourseHeroAdminSectionId>("left");
  const [urlOtpModalOpen, setUrlOtpModalOpen] = useState(false);
  const draftKey = `course:${isNew ? "new" : String(params.id)}`;
  const [item, setItem] = useState<Partial<AdminCourse>>(() => {
    if (isNew) {
      const modern = takeAdminDraftValue<Partial<AdminCourse>>(draftKey);
      const legacy = !modern ? readCourseDraft("new") : null;
      const restored =
        modern ??
        (legacy?.item
          ? { value: legacy.item, updatedAt: legacy.updatedAt }
          : null);
      if (restored) {
        return { ...EMPTY, ...restored.value };
      }
    }
    return EMPTY;
  });
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [serverBaseline, setServerBaseline] =
    useState<Partial<AdminCourse> | null>(() => (isNew ? EMPTY : null));
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [duplicating, setDuplicating] = useState(false);
  const [hydrated, setHydrated] = useState(isNew);
  const draftRestoreToastedRef = useRef(false);
  const {
    dirty,
    draftSavedAt,
    setBaseline,
    markSaved,
    noteRestored,
    persistNow,
  } = useAdminEditorDraft<Partial<AdminCourse>>({
    draftKey,
    value: item,
    hydrated,
    version: typeof item.version === "number" ? item.version : null,
  });

  useEffect(() => {
    adminCategories
      .list({ page: 1, pageSize: 200 })
      .then((res) => setCategories(res.items))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (isNew) {
      const modern = takeAdminDraftValue<Partial<AdminCourse>>(draftKey);
      const legacy = !modern ? readCourseDraft("new") : null;
      const restored =
        modern ??
        (legacy?.item
          ? { value: legacy.item, updatedAt: legacy.updatedAt }
          : null);
      if (restored) {
        const next = { ...EMPTY, ...restored.value };
        noteRestored(EMPTY, restored.updatedAt);
        if (!draftRestoreToastedRef.current) {
          draftRestoreToastedRef.current = true;
          toast.success("Restored your unsaved new-course draft.");
        }
        if (legacy) {
          writeAdminDraft(draftKey, next, null);
          clearCourseDraft("new");
        }
      } else {
        setBaseline(EMPTY);
      }
      return;
    }
    let cancelled = false;
    adminCourses
      .get(params.id)
      .then((data) => {
        if (cancelled) return;
        // Merge DB contentJson onto the static catalog so every section field is filled
        // for the 9 known courses (empty CMS fields never wipe static copy).
        const cms = parseCourseCmsPayload(data.contentJson, data.slug || "");
        const serverItem: Partial<AdminCourse> = {
          ...data,
          price: toNum(data.price),
          originalPrice: toNum(data.originalPrice),
          rating: snapCourseRating(toNum(data.rating)),
          contentJson: cms,
          brochurePdfs: asCoursePdfs(data.brochurePdfs),
          curriculumPdfs: asCoursePdfs(data.curriculumPdfs),
          brochureMediaIds: Array.isArray(data.brochureMediaIds)
            ? data.brochureMediaIds
            : asCoursePdfs(data.brochurePdfs).map((p) => p.id),
          curriculumMediaIds: Array.isArray(data.curriculumMediaIds)
            ? data.curriculumMediaIds
            : asCoursePdfs(data.curriculumPdfs).map((p) => p.id),
        };
        const modern = takeAdminDraftValue<Partial<AdminCourse>>(
          draftKey,
          typeof serverItem.version === "number" ? serverItem.version : null,
        );
        const legacy = !modern ? readCourseDraft(String(params.id)) : null;
        const restored =
          modern ??
          (legacy?.item
            ? { value: legacy.item, updatedAt: legacy.updatedAt }
            : null);
        if (restored) {
          setItem(restored.value);
          noteRestored(serverItem, restored.updatedAt);
          setServerBaseline(serverItem);
          if (!draftRestoreToastedRef.current) {
            draftRestoreToastedRef.current = true;
            toast.success(
              "Restored your unsaved draft — click Save when ready.",
            );
          }
          if (legacy) {
            writeAdminDraft(
              draftKey,
              restored.value,
              typeof serverItem.version === "number"
                ? serverItem.version
                : null,
            );
            clearCourseDraft(String(params.id));
          }
        } else {
          setItem(serverItem);
          setBaseline(serverItem);
          setServerBaseline(serverItem);
        }
        setHydrated(true);
      })
      .catch(
        (err) =>
          !cancelled &&
          toast.error(errorMessage(err, "Could not load course.")),
      )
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

  function sectionStatusOf(key: CourseSectionKey): "draft" | "published" {
    return cms.page.sectionStatus?.[key] ?? "published";
  }

  function patchSectionStatus(
    key: CourseSectionKey,
    status: "draft" | "published",
  ) {
    setCms((cms) => ({
      ...cms,
      page: {
        ...cms.page,
        sectionStatus: { ...cms.page.sectionStatus, [key]: status },
      },
    }));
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
            price,
            originalPrice,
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
      toast.error(
        "Add at least one brochure PDF and one curriculum PDF in Identity.",
      );
      setTab("identity");
      return;
    }
    if (!item.featuredMediaId) {
      toast.error(
        "Add a card image in Identity. Each course needs its own listing image.",
      );
      setTab("identity");
      return;
    }
    setSaving(true);
    try {
      await ensureAdminSession();
      const cms = readCms(item);
      const selectedCategory = categories.find((c) => c.id === item.categoryId);
      const pageCategory = categoryFromSlug(selectedCategory?.slug);
      const resolvedDuration = resolveCourseDuration({
        glanceRows: cms.page.glanceRows,
        contentJson: cms,
        dbDuration: item.trainingDuration as string,
        slug: String(item.slug || ""),
      });

      const contentJson: CourseCmsPayload = {
        ...cms,
        page: {
          ...cms.page,
          title: String(item.title),
          shortTitle: cms.page.shortTitle || String(item.title),
          slug: String(item.slug || cms.page.slug || ""),
          duration: resolvedDuration,
          category: pageCategory,
          isSafe:
            typeof cms.page.isSafe === "boolean"
              ? cms.page.isSafe
              : pageCategory === "safe",
        },
        offer: {
          ...cms.offer,
          price: toNum(item.price),
          originalPrice: toNum(item.originalPrice),
        },
        hero: {
          ...cms.hero,
          infoItems: syncDurationCredentialIntoInfoItems(
            cms.hero.infoItems,
            resolvedDuration,
            cms.page.credential,
          ),
          trustBar: {
            ...cms.hero.trustBar,
            stats: ensureHeroMetricsStats(cms.hero.trustBar.stats),
          },
          partnerStrip: {
            ...(cms.hero.partnerStrip ?? {
              accentText: "",
              title: "",
              logos: [],
            }),
            logos: (cms.hero.partnerStrip?.logos ?? [])
              .filter((logo) => logo.src?.trim())
              .slice(0, 2),
          },
        },
        // Explicit — must persist Identity listing-card icons/labels (stars, bonus, etc.).
        listingCard: {
          ...cms.listingCard,
          duration: {
            ...cms.listingCard.duration,
            label: resolvedDuration,
          },
        },
        certificateImage: cms.certificateImage,
        certificateImageAlt: cms.certificateImageAlt,
        certificateCtaLabel: cms.certificateCtaLabel,
        certificateLinkedinUrl:
          cms.certificateLinkedinUrl ||
          "https://www.linkedin.com/company/empiric-management-solutions/",
        certificateShareTitle: cms.certificateShareTitle,
        certificateShareMessage: cms.certificateShareMessage,
        seoDescription: cms.seoDescription,
      };

      let resolvedSlug = (item.slug as string)?.trim()
        ? toSlug(String(item.slug))
        : "";
      if (item.status === "PUBLISHED" && !resolvedSlug && item.title) {
        resolvedSlug = toSlug(String(item.title));
      }

      const payload = {
        title: item.title,
        slug: resolvedSlug,
        categoryId: item.categoryId,
        shortDescription:
          (item.shortDescription as string | null | undefined) ?? null,
        trainingDuration:
          (item.trainingDuration as string | null | undefined) ?? null,
        price: toNum(item.price),
        originalPrice: toNum(item.originalPrice),
        rating: snapCourseRating(toNum(item.rating)),
        status: item.status,
        featuredMediaId:
          (item.featuredMediaId as string | null | undefined) ?? null,
        contentJson,
        brochureMediaIds: brochurePdfs.map((p) => p.id),
        curriculumMediaIds: curriculumPdfs.map((p) => p.id),
      };

      if (isNew) {
        const created = await adminCourses.create({
          ...payload,
          slug: resolvedSlug || undefined,
        });
        markSaved(item);
        setServerBaseline(created);
        clearCourseDraft("new");
        bustCmsCache();
        toast.success("Course created.");
        router.replace(`/admin/courses/${created.id}`);
      } else {
        const updated = await adminCourses.update(item.id as string, {
          ...payload,
          version: item.version as number,
        });
        const nextCms = parseCourseCmsPayload(
          updated.contentJson,
          updated.slug || "",
        );
        const nextItem: Partial<AdminCourse> = {
          ...updated,
          price: toNum(updated.price),
          originalPrice: toNum(updated.originalPrice),
          rating: snapCourseRating(toNum(updated.rating)),
          contentJson: nextCms,
          brochurePdfs: asCoursePdfs(updated.brochurePdfs),
          curriculumPdfs: asCoursePdfs(updated.curriculumPdfs),
        };
        setItem(nextItem);
        markSaved(nextItem);
        setServerBaseline(nextItem);
        clearCourseDraft(String(item.id));
        bustCmsCache();
        toast.success("Saved.");
      }
    } catch (err) {
      persistNow();
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDuplicate() {
    if (!item.id) return;
    setDuplicating(true);
    try {
      const duplicated = await adminCourses.duplicate(String(item.id));
      toast.success("Course duplicated as draft.");
      router.push(`/admin/courses/${duplicated.id}`);
    } catch (err) {
      toast.error(errorMessage(err, "Failed to duplicate course"));
    } finally {
      setDuplicating(false);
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
  const categorySlug =
    categories.find((c) => c.id === item.categoryId)?.slug ?? "";
  const publicPath = item.slug ? `/${categorySlug}/${item.slug}` : undefined;
  const hasLockedSlug = Boolean(
    !isNew &&
    serverBaseline?.slug &&
    !serverBaseline.slug.startsWith("draft-") &&
    !serverBaseline.isDraftSlug,
  );

  return (
    <div>
      <PageHeader
        title={
          isNew
            ? (item.title as string) || "New Course"
            : (item.title as string) || "Course"
        }
        description={publicPath}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {!isNew && item.id ? (
              <>
                <Link
                  href={`/admin/courses/${item.id}/preview`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-primary-700 shadow-xs transition"
                  title="Preview Course in Frontend UI"
                >
                  <Eye className="size-4 text-slate-500" />
                  <span>Preview</span>
                </Link>
                <ContentActions
                  item={item as AdminCourse}
                  client={adminCourses}
                  canManage={canManage}
                  onChange={(next) => {
                    const nextCms = parseCourseCmsPayload(
                      next.contentJson,
                      next.slug || "",
                    );
                    setItem({
                      ...next,
                      price: toNum(next.price),
                      originalPrice: toNum(next.originalPrice),
                      rating: snapCourseRating(toNum(next.rating)),
                      contentJson: nextCms,
                    });
                  }}
                  onDeleted={() => router.push("/admin/courses")}
                />
                {canManage &&
                  item.status === "PUBLISHED" &&
                  !item.deletedAt && (
                    <Button
                      type="button"
                      variant="secondary"
                      loading={duplicating}
                      disabled={duplicating}
                      onClick={handleDuplicate}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold shadow-xs"
                      title="Duplicate Course as Draft"
                    >
                      <Copy className="size-4 text-slate-500" />
                      <span>Duplicate</span>
                    </Button>
                  )}
              </>
            ) : null}
            {canManage ? (
              <div className="flex flex-col items-end gap-1">
                <AdminDraftStatus dirty={dirty} draftSavedAt={draftSavedAt} />
                <Button loading={saving} onClick={handleSave}>
                  {isNew ? "Create course" : "Save changes"}
                </Button>
              </div>
            ) : null}
          </div>
        }
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => {
          const isSection = SECTION_TAB_KEYS.includes(
            t.key as CourseSectionKey,
          );
          const isDraft =
            isSection && sectionStatusOf(t.key as CourseSectionKey) === "draft";
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                tab === t.key
                  ? "bg-primary-700 text-white"
                  : "bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              {t.label}
              {isDraft ? (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                    tab === t.key
                      ? "bg-white/20 text-white"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  Draft
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {tab === "identity" ? (
        <Card>
          <h3 className="font-heading text-sm font-bold text-slate-900">
            Identity
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Core course fields used in listings and the detail page header.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Title" required className="sm:col-span-2">
              <Input
                value={(item.title as string) ?? ""}
                onChange={(e) => {
                  const title = e.target.value;
                  const shouldAutoSlug = isNew || !hasLockedSlug;
                  const autoSlug = shouldAutoSlug
                    ? toSlug(title)
                    : (item.slug as string);
                  setItem((p) => ({
                    ...p,
                    title,
                    ...(shouldAutoSlug ? { slug: autoSlug } : {}),
                  }));
                  patchPage({
                    title,
                    shortTitle: title,
                    ...(shouldAutoSlug ? { slug: autoSlug } : {}),
                  });
                }}
                disabled={!canManage}
              />
            </Field>

            {isNew || !hasLockedSlug ? (
              <Field
                label="Slug"
                hint="Auto-generates from title, or enter a custom URL slug."
              >
                <Input
                  value={(item.slug as string) ?? ""}
                  onChange={(e) => {
                    const slug = toSlug(e.target.value);
                    setItem((p) => ({ ...p, slug }));
                    patchPage({ slug });
                  }}
                  disabled={!canManage}
                  placeholder="e.g. certified-ai-professional-caip-certification-training"
                />
              </Field>
            ) : (
              <div className="sm:col-span-2 rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800 border border-amber-200">
                        <Lock className="size-3" />
                        Protected Course URL
                      </span>
                      <span className="text-xs text-slate-500 font-medium">
                        (Changes require email OTP verification)
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <code className="font-mono text-xs font-bold text-slate-900 bg-white px-3 py-1.5 rounded-lg border border-slate-200">
                        /{categorySlug}/{item.slug}
                      </code>
                    </div>
                  </div>

                  {canManage && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setUrlOtpModalOpen(true)}
                      className="flex items-center gap-1.5 self-start sm:self-auto text-xs font-bold shadow-xs cursor-pointer"
                    >
                      <Lock className="size-3.5 text-amber-600" />
                      Change Course URL / Slug
                    </Button>
                  )}
                </div>
                <p className="mt-2 text-[11px] text-slate-500">
                  Course URLs are protected from accidental edits to preserve
                  SEO ranking, indexing, and shared student links.
                </p>
              </div>
            )}
            <Field
              label="Category"
              required
              hint="Every course must belong to a category."
            >
              <Select
                value={(item.categoryId as string) ?? ""}
                onChange={(e) => {
                  const categoryId = e.target.value;
                  const cat = categories.find((c) => c.id === categoryId);
                  const pageCategory = categoryFromSlug(cat?.slug);
                  setItem((p) => ({ ...p, categoryId }));
                  patchPage({
                    category: pageCategory,
                    isSafe: pageCategory === "safe",
                  });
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
                onChange={(e) =>
                  setItem((p) => ({
                    ...p,
                    status: e.target.value as ContentStatus,
                  }))
                }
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
                onChange={(e) =>
                  setItem((p) => ({ ...p, trainingDuration: e.target.value }))
                }
                disabled={!canManage}
                placeholder="e.g. 2 Days Training"
              />
            </Field>
            <Field
              label="Rating"
              hint="1 – 5 in half-star steps — shown on home and category course cards"
            >
              <Select
                value={String(snapCourseRating(toNum(item.rating)))}
                onChange={(e) =>
                  setItem((p) => ({
                    ...p,
                    rating: Number(e.target.value),
                  }))
                }
                disabled={!canManage}
              >
                {COURSE_RATING_OPTIONS.map((value) => (
                  <option key={value} value={String(value)}>
                    {value % 1 === 0 ? `${value}.0` : String(value)} stars
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <div className="mt-8 border-t border-slate-200 pt-6">
            <h4 className="font-heading text-sm font-bold text-slate-900">
              Downloadable PDFs
            </h4>
            <p className="mt-1 text-xs text-slate-500">
              Required for brochure and curriculum lead forms. When a learner
              submits details, these files are emailed to them automatically.
              Max 10 PDFs each.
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
            <h4 className="font-heading text-sm font-bold text-slate-900">
              Listing card details
            </h4>
            <p className="mt-1 text-xs text-slate-500">
              Card image, icons, and labels for home, category, and “Explore
              courses” cards. Same icon picker as categories. Course duration
              text comes from Highlights → At a Glance (row id{" "}
              <code className="rounded bg-slate-100 px-1">duration</code>).
            </p>

            <div className="mt-4">
              <MediaPickerField
                label="Card image"
                folder="courses"
                disabled={!canManage}
                value={
                  item.featuredMediaId
                    ? {
                        id: String(item.featuredMediaId),
                        url: String(item.featuredMediaUrl || ""),
                      }
                    : null
                }
                onChange={(asset) =>
                  setItem((p) => ({
                    ...p,
                    featuredMediaId: asset?.id ?? null,
                    featuredMediaUrl: asset?.url ?? null,
                  }))
                }
              />
              <p className="mt-1.5 text-xs text-slate-500">
                Required. This image is shown on the home page and category
                course cards. Use a unique image for each course.
              </p>
            </div>

            <div className="mt-5 space-y-5">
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
                        assured: {
                          ...cms.listingCard.assured,
                          label: e.target.value,
                        },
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
                        date: {
                          ...cms.listingCard.date,
                          label: e.target.value,
                        },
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
                        bonus: {
                          ...cms.listingCard.bonus,
                          label: e.target.value,
                        },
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
                      findGlanceDuration(cms.page.glanceRows) ||
                      cleanDurationText(item.trainingDuration as string) ||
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
                  <strong>Save changes</strong> after picking an icon — then
                  refresh the public page.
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
              <h3 className="font-heading text-sm font-bold text-slate-900">
                Hero — left content
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Matches{" "}
                <code className="rounded bg-slate-100 px-1">
                  CourseHeroContent
                </code>
                : partner strip, title, description, info grid, CTAs, bullets,
                and hero metrics.
              </p>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2 space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Partner strip (under breadcrumbs)
                  </p>
                  <PartnerStripLogosEditor
                    value={cms.hero.partnerStrip?.logos ?? []}
                    disabled={!canManage}
                    onChange={(logos) =>
                      patchHero({
                        partnerStrip: {
                          ...(cms.hero.partnerStrip ?? {
                            accentText: "",
                            title: "",
                            logos: [],
                          }),
                          logos: logos.slice(0, 2),
                        },
                      })
                    }
                  />
                  <Field
                    label="Accent line"
                    hint="Orange text — e.g. Official SAFe® certification course"
                  >
                    <Input
                      value={
                        cms.hero.partnerStrip?.accentText ??
                        cms.page.badge ??
                        ""
                      }
                      disabled={!canManage}
                      onChange={(e) => {
                        const accentText = e.target.value;
                        patchPage({ badge: accentText });
                        patchHero({
                          partnerStrip: {
                            ...(cms.hero.partnerStrip ?? {
                              accentText: "",
                              title: "",
                              logos: [],
                            }),
                            accentText,
                          },
                        });
                      }}
                    />
                  </Field>
                  <Field
                    label="Partner title"
                    hint="Bold black line — e.g. Official Bronze Partner"
                  >
                    <Input
                      value={
                        cms.hero.partnerStrip?.title ||
                        cms.page.partnerTitle ||
                        cms.hero.guaranteeBar.partnerTitle ||
                        ""
                      }
                      disabled={!canManage}
                      onChange={(e) => {
                        const title = e.target.value;
                        patchPage({ partnerTitle: title });
                        patchHero({
                          partnerStrip: {
                            ...(cms.hero.partnerStrip ?? {
                              accentText: "",
                              title: "",
                              logos: [],
                            }),
                            title,
                          },
                          guaranteeBar: {
                            ...cms.hero.guaranteeBar,
                            partnerTitle: title,
                          },
                        });
                      }}
                    />
                  </Field>
                </div>
                <Field
                  label="Title before highlight"
                  hint="Plain text before the colored part. Spaces are added automatically."
                >
                  <Input
                    value={cms.page.titleBefore}
                    disabled={!canManage}
                    onChange={(e) => patchPage({ titleBefore: e.target.value })}
                  />
                </Field>
                <Field
                  label="Title highlight"
                  hint="Colored words — put brackets here if they should be highlighted, e.g. (ICP-ACC)."
                >
                  <Input
                    value={cms.page.titleHighlight}
                    disabled={!canManage}
                    onChange={(e) =>
                      patchPage({ titleHighlight: e.target.value })
                    }
                  />
                </Field>
                <Field
                  label="Title after highlight"
                  className="sm:col-span-2"
                  hint="Plain text after the colored part."
                >
                  <Input
                    value={cms.page.titleAfter}
                    disabled={!canManage}
                    onChange={(e) => patchPage({ titleAfter: e.target.value })}
                  />
                </Field>
                <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Live title preview
                  </p>
                  <p className="mt-1 font-heading text-lg font-bold text-[#001533]">
                    {cms.page.titleBefore}
                    {courseTitleGap(
                      cms.page.titleBefore,
                      cms.page.titleHighlight,
                    )}
                    <span
                      className="bg-clip-text text-transparent"
                      style={{
                        backgroundImage:
                          "linear-gradient(90deg, #8A3FFC 0%, #E52E71 100%)",
                      }}
                    >
                      {cms.page.titleHighlight}
                    </span>
                    {courseTitleGap(
                      cms.page.titleHighlight,
                      cms.page.titleAfter,
                    )}
                    {cms.page.titleAfter}
                  </p>
                </div>
                <Field label="Description" className="sm:col-span-2">
                  <Textarea
                    value={cms.page.description}
                    disabled={!canManage}
                    onChange={(e) => patchPage({ description: e.target.value })}
                  />
                </Field>
                <Field
                  label="Duration (syncs into info grid)"
                  hint="Updates the Duration row in the info grid (creates it if missing)."
                >
                  <Input
                    value={cms.page.duration}
                    disabled={!canManage}
                    onChange={(e) => {
                      const duration = e.target.value;
                      setCms((cms) => ({
                        ...cms,
                        page: { ...cms.page, duration },
                        hero: {
                          ...cms.hero,
                          infoItems: syncDurationCredentialIntoInfoItems(
                            cms.hero.infoItems,
                            duration,
                            cms.page.credential,
                          ),
                        },
                      }));
                    }}
                  />
                </Field>
                <Field
                  label="Credential (syncs into info grid)"
                  hint="Updates the Credential row in the info grid (creates it if missing)."
                >
                  <Input
                    value={cms.page.credential}
                    disabled={!canManage}
                    onChange={(e) => {
                      const credential = e.target.value;
                      setCms((cms) => ({
                        ...cms,
                        page: { ...cms.page, credential },
                        hero: {
                          ...cms.hero,
                          infoItems: syncDurationCredentialIntoInfoItems(
                            cms.hero.infoItems,
                            cms.page.duration,
                            credential,
                          ),
                        },
                      }));
                    }}
                  />
                </Field>
                <div className="sm:col-span-2">
                  <CourseInfoItemsEditor
                    value={cms.hero.infoItems}
                    disabled={!canManage}
                    onChange={(infoItems) => {
                      const synced = durationCredentialFromInfoItems(infoItems);
                      setCms((cms) => ({
                        ...cms,
                        page: { ...cms.page, ...synced },
                        hero: { ...cms.hero, infoItems },
                      }));
                    }}
                  />
                </div>
                <Field label="Primary CTA label">
                  <Input
                    value={cms.hero.primaryCta.label}
                    disabled={!canManage}
                    onChange={(e) =>
                      patchHero({
                        primaryCta: {
                          ...cms.hero.primaryCta,
                          label: e.target.value,
                        },
                      })
                    }
                  />
                </Field>
                <Field
                  label="Primary CTA href"
                  hint="Use #batches to smooth-scroll to the batch schedule (also accepts #upcoming-dates)."
                >
                  <Input
                    value={cms.hero.primaryCta.href}
                    disabled={!canManage}
                    placeholder="#batches"
                    onChange={(e) =>
                      patchHero({
                        primaryCta: {
                          ...cms.hero.primaryCta,
                          href: e.target.value,
                        },
                      })
                    }
                  />
                </Field>
                <Field label="Brochure button label" className="sm:col-span-2">
                  <Input
                    value={cms.hero.secondaryCta.label}
                    disabled={!canManage}
                    onChange={(e) =>
                      patchHero({
                        secondaryCta: {
                          ...cms.hero.secondaryCta,
                          label: e.target.value,
                        },
                      })
                    }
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
                <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                  <p className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Hero metrics (under left column)
                  </p>
                  <HeroMetricsEditor
                    value={cms.hero.trustBar.stats}
                    disabled={!canManage}
                    onChange={(stats) =>
                      patchHero({ trustBar: { ...cms.hero.trustBar, stats } })
                    }
                  />
                </div>
              </div>
            </Card>
          ) : null}

          {heroSection === "pricing" ? (
            <Card>
              <h3 className="font-heading text-sm font-bold text-slate-900">
                Hero — pricing card (right)
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                <code className="rounded bg-slate-100 px-1">
                  CoursePricingCard
                </code>{" "}
                — image, price, and fee chrome. Not the inquiry form.
              </p>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field
                  label="Price (₹)"
                  hint="Leave empty to remove pricing (informational-only course). Hides pricing from homepage cards, category cards, and course hero card."
                >
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      placeholder="e.g. 24999 (or leave blank to remove)"
                      value={
                        item.price != null && item.price !== ""
                          ? String(item.price)
                          : ""
                      }
                      disabled={!canManage}
                      onChange={(e) => {
                        const price =
                          e.target.value === "" ? null : Number(e.target.value);
                        syncPrice(price, toNum(item.originalPrice));
                      }}
                    />
                    {item.price != null && item.price !== "" && canManage ? (
                      <Button
                        type="button"
                        variant="secondary"
                        className="shrink-0 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
                        onClick={() => syncPrice(null, null)}
                      >
                        Remove price
                      </Button>
                    ) : null}
                  </div>
                </Field>
                <Field
                  label="Compare price (₹)"
                  hint="Struck-through price on listing cards. Leave blank or ≤ sale price to hide."
                >
                  <Input
                    type="number"
                    placeholder="e.g. 34999"
                    value={
                      item.originalPrice != null && item.originalPrice !== ""
                        ? String(item.originalPrice)
                        : ""
                    }
                    disabled={!canManage}
                    onChange={(e) => {
                      const originalPrice =
                        e.target.value === "" ? null : Number(e.target.value);
                      syncPrice(toNum(item.price), originalPrice);
                    }}
                  />
                </Field>
                <Field label="Exam fee badge">
                  <Input
                    value={cms.offer.examFeeBadge}
                    disabled={!canManage}
                    onChange={(e) =>
                      patchOffer({ examFeeBadge: e.target.value })
                    }
                  />
                </Field>
                <div className="sm:col-span-2">
                  <MediaPickerField
                    label="Pricing card image"
                    folder="courses"
                    value={
                      cms.hero.pricingCard.image
                        ? {
                            id: cms.hero.pricingCard.image,
                            url: cms.hero.pricingCard.image,
                          }
                        : null
                    }
                    onChange={(asset) =>
                      patchHeroPricing({
                        image: asset?.url ?? "/images/course-detail/hero.jpg",
                      })
                    }
                  />
                </div>
                <Field label="Image alt" className="sm:col-span-2">
                  <Input
                    value={cms.hero.pricingCard.imageAlt}
                    disabled={!canManage}
                    onChange={(e) =>
                      patchHeroPricing({ imageAlt: e.target.value })
                    }
                  />
                </Field>
                <Field label="Live badge">
                  <Input
                    value={cms.hero.pricingCard.liveBadge}
                    disabled={!canManage}
                    onChange={(e) =>
                      patchHeroPricing({ liveBadge: e.target.value })
                    }
                  />
                </Field>
                <Field label="Fee label">
                  <Input
                    value={cms.hero.pricingCard.feeLabel}
                    disabled={!canManage}
                    onChange={(e) =>
                      patchHeroPricing({ feeLabel: e.target.value })
                    }
                  />
                </Field>
                <Field label="Card CTA label">
                  <Input
                    value={cms.hero.pricingCard.ctaLabel}
                    disabled={!canManage}
                    onChange={(e) =>
                      patchHeroPricing({ ctaLabel: e.target.value })
                    }
                  />
                </Field>
                <Field label="Card CTA href">
                  <Input
                    value={cms.hero.pricingCard.ctaHref}
                    disabled={!canManage}
                    onChange={(e) =>
                      patchHeroPricing({ ctaHref: e.target.value })
                    }
                  />
                </Field>
                <Field label="No prerequisites label">
                  <Input
                    value={cms.hero.pricingCard.noPrereqLabel}
                    disabled={!canManage}
                    onChange={(e) =>
                      patchHeroPricing({ noPrereqLabel: e.target.value })
                    }
                  />
                </Field>
                <Field label="Advisor label">
                  <Input
                    value={cms.hero.pricingCard.advisorLabel}
                    disabled={!canManage}
                    onChange={(e) =>
                      patchHeroPricing({ advisorLabel: e.target.value })
                    }
                  />
                </Field>
                <div className="sm:col-span-2">
                  <PricingFeaturesEditor
                    value={cms.page.pricingFeatures}
                    disabled={!canManage}
                    onChange={(pricingFeatures) =>
                      patchPage({ pricingFeatures })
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
          <h3 className="font-heading text-sm font-bold text-slate-900">
            Course Curriculum
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Left-column curriculum accordion. Download button opens the shared
            curriculum lead form.
          </p>
          <SectionStatusToggle
            status={sectionStatusOf("curriculum")}
            disabled={!canManage}
            onChange={(next) => patchSectionStatus("curriculum", next)}
          />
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
                onChange={(e) =>
                  patchPage({ curriculumDownloadLabel: e.target.value })
                }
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
            <h3 className="font-heading text-sm font-bold text-slate-900">
              Course Highlights
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Matches{" "}
              <code className="rounded bg-slate-100 px-1">
                CourseHighlightsSection
              </code>
              .
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Section badge">
                <Input
                  value={cms.page.highlightBadge}
                  disabled={!canManage}
                  onChange={(e) =>
                    patchPage({ highlightBadge: e.target.value })
                  }
                />
              </Field>
              <Field label="Section heading">
                <Input
                  value={cms.page.highlightHeading}
                  disabled={!canManage}
                  onChange={(e) =>
                    patchPage({ highlightHeading: e.target.value })
                  }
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
            <h3 className="font-heading text-sm font-bold text-slate-900">
              At a Glance
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Matches{" "}
              <code className="rounded bg-slate-100 px-1">
                CourseGlanceCard
              </code>
              .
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
                  onChange={(e) =>
                    patchPage({ glanceCtaLabel: e.target.value })
                  }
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
            <h3 className="font-heading text-sm font-bold text-slate-900">
              Course Overview
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Matches{" "}
              <code className="rounded bg-slate-100 px-1">
                CourseOverviewBlock
              </code>
              .
            </p>
            <SectionStatusToggle
              status={sectionStatusOf("overview")}
              disabled={!canManage}
              onChange={(next) => patchSectionStatus("overview", next)}
            />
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
                  onChange={(e) =>
                    patchPage({ overviewDescription: e.target.value })
                  }
                />
              </Field>
              <div className="sm:col-span-2">
                <OverviewFeaturesEditor
                  value={cms.page.overviewFeatures}
                  disabled={!canManage}
                  onChange={(overviewFeatures) =>
                    patchPage({ overviewFeatures })
                  }
                />
              </div>
            </div>
          </Card>
          <Card>
            <h3 className="font-heading text-sm font-bold text-slate-900">
              Certificate card
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Matches{" "}
              <code className="rounded bg-slate-100 px-1">
                CourseCertificateCard
              </code>
              .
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
                      certificateImage:
                        asset?.url ?? "/images/course-detail/certificate.png",
                    }))
                  }
                />
              </div>
              <Field label="Image alt" className="sm:col-span-2">
                <Input
                  value={cms.certificateImageAlt}
                  disabled={!canManage}
                  onChange={(e) =>
                    setCms((prev) => ({
                      ...prev,
                      certificateImageAlt: e.target.value,
                    }))
                  }
                />
              </Field>
              <Field label="CTA label">
                <Input
                  value={cms.certificateCtaLabel}
                  disabled={!canManage}
                  onChange={(e) =>
                    setCms((prev) => ({
                      ...prev,
                      certificateCtaLabel: e.target.value,
                    }))
                  }
                />
              </Field>
              <Field label="LinkedIn URL" hint="Company LinkedIn profile link">
                <Input
                  value={cms.certificateLinkedinUrl}
                  disabled={!canManage}
                  placeholder="https://www.linkedin.com/company/empiric-management-solutions/"
                  onChange={(e) =>
                    setCms((prev) => ({
                      ...prev,
                      certificateLinkedinUrl: e.target.value,
                    }))
                  }
                />
              </Field>
            </div>
          </Card>
        </div>
      ) : null}

      {tab === "batches" ? (
        <div className="space-y-6">
          <Card>
            <h3 className="font-heading text-sm font-bold text-slate-900">
              Batch Schedule
            </h3>
            <SectionStatusToggle
              status={sectionStatusOf("batches")}
              disabled={!canManage}
              onChange={(next) => patchSectionStatus("batches", next)}
            />
            <p className="mt-1 text-xs text-slate-500">
              Nearest future batch (by start date) appears in the public
              sidebar; the rest list on the left. Set Start date for correct
              ordering.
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
                  defaultOriginalPrice={
                    toNum(item.originalPrice) ?? cms.offer.originalPrice ?? 0
                  }
                  onChange={(batches) => patchOffer({ batches })}
                />
              </div>
            </div>
          </Card>
        </div>
      ) : null}

      {tab === "about" ? (
        <Card>
          <h3 className="font-heading text-sm font-bold text-slate-900">
            About Certification
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Matches{" "}
            <code className="rounded bg-slate-100 px-1">
              CourseAboutCertificationBlock
            </code>
            .
          </p>
          <SectionStatusToggle
            status={sectionStatusOf("about")}
            disabled={!canManage}
            onChange={(next) => patchSectionStatus("about", next)}
          />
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
          <h3 className="font-heading text-sm font-bold text-slate-900">
            Learning Objectives
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Matches{" "}
            <code className="rounded bg-slate-100 px-1">
              CourseObjectivesBlock
            </code>
            .
          </p>
          <SectionStatusToggle
            status={sectionStatusOf("objectives")}
            disabled={!canManage}
            onChange={(next) => patchSectionStatus("objectives", next)}
          />
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Section badge">
                <Input
                  value={cms.page.objectivesBadge}
                  disabled={!canManage}
                  onChange={(e) =>
                    patchPage({ objectivesBadge: e.target.value })
                  }
                />
              </Field>
              <Field label="Section title">
                <Input
                  value={cms.page.objectivesTitle}
                  disabled={!canManage}
                  onChange={(e) =>
                    patchPage({ objectivesTitle: e.target.value })
                  }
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
          <h3 className="font-heading text-sm font-bold text-slate-900">
            Exam Guide
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Matches{" "}
            <code className="rounded bg-slate-100 px-1">
              CourseExamGuideBlock
            </code>{" "}
            — badge, title, description, and stats.
          </p>
          <SectionStatusToggle
            status={sectionStatusOf("exam")}
            disabled={!canManage}
            onChange={(next) => patchSectionStatus("exam", next)}
          />
          <p className="mt-1 text-xs text-slate-500">
            Remove all stats and keep just the heading + description if you
            don&apos;t have exam stats for this course yet — use each
            stat&apos;s &quot;Remove&quot; button below.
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
          <h3 className="font-heading text-sm font-bold text-slate-900">
            Practice Test
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Matches{" "}
            <code className="rounded bg-slate-100 px-1">CourseTestBlock</code>.
          </p>
          <SectionStatusToggle
            status={sectionStatusOf("test")}
            disabled={!canManage}
            onChange={(next) => patchSectionStatus("test", next)}
          />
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
          <h3 className="font-heading text-sm font-bold text-slate-900">
            FAQs
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Matches{" "}
            <code className="rounded bg-slate-100 px-1">CourseFaqBlock</code>.
          </p>
          <SectionStatusToggle
            status={sectionStatusOf("faq")}
            disabled={!canManage}
            onChange={(next) => patchSectionStatus("faq", next)}
          />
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
          <h3 className="font-heading text-sm font-bold text-slate-900">
            Next Step CTA
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Matches{" "}
            <code className="rounded bg-slate-100 px-1">CourseNextStepCta</code>{" "}
            — eyebrow, title parts, description, and advisor image. (CTAs are
            automatically set to &ldquo;View Upcoming Batch&rdquo; and
            &ldquo;Talk to Advisor&rdquo;).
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
                onChange={(e) =>
                  patchPage({ nextStepTitleBefore: e.target.value })
                }
              />
            </Field>
            <Field label="Title highlight">
              <Input
                value={cms.page.nextStepHighlight}
                disabled={!canManage}
                onChange={(e) =>
                  patchPage({ nextStepHighlight: e.target.value })
                }
              />
            </Field>
            <Field label="Title after highlight" className="sm:col-span-2">
              <Input
                value={cms.page.nextStepTitleAfter}
                disabled={!canManage}
                onChange={(e) =>
                  patchPage({ nextStepTitleAfter: e.target.value })
                }
              />
            </Field>
            <Field label="Description" className="sm:col-span-2">
              <Textarea
                value={
                  cms.page.nextStepDescription || cms.offer.nextStepDescription
                }
                disabled={!canManage}
                onChange={(e) => {
                  const nextStepDescription = e.target.value;
                  patchPage({ nextStepDescription });
                  patchOffer({ nextStepDescription });
                }}
              />
            </Field>
            <div className="sm:col-span-2">
              <MediaPickerField
                label="CTA person image"
                folder="courses"
                value={
                  cms.page.nextStepImage
                    ? {
                        id: cms.page.nextStepImage,
                        url: cms.page.nextStepImage,
                      }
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
                onChange={(e) =>
                  patchPage({ nextStepImageAlt: e.target.value })
                }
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

      {!isNew && item.id ? (
        <CourseUrlOtpModal
          open={urlOtpModalOpen}
          courseId={String(item.id)}
          courseTitle={(item.title as string) || "Course"}
          currentSlug={(item.slug as string) || ""}
          categorySlug={categorySlug}
          categoryId={item.categoryId as string}
          onClose={() => setUrlOtpModalOpen(false)}
          onSuccess={(newSlug, updatedCourse) => {
            if (updatedCourse) {
              const nextCms = parseCourseCmsPayload(
                updatedCourse.contentJson,
                updatedCourse.slug || "",
              );
              const nextItem: Partial<AdminCourse> = {
                ...updatedCourse,
                price: toNum(updatedCourse.price),
                originalPrice: toNum(updatedCourse.originalPrice),
                rating: snapCourseRating(toNum(updatedCourse.rating)),
                contentJson: nextCms,
                brochurePdfs: asCoursePdfs(updatedCourse.brochurePdfs),
                curriculumPdfs: asCoursePdfs(updatedCourse.curriculumPdfs),
              };
              setItem(nextItem);
              markSaved(nextItem);
              setServerBaseline(nextItem);
              clearCourseDraft(String(item.id));
              bustCmsCache();
            } else {
              setItem((p) => ({ ...p, slug: newSlug }));
              setServerBaseline((p) =>
                p ? { ...p, slug: newSlug, isDraftSlug: false } : p,
              );
              patchPage({ slug: newSlug });
              bustCmsCache();
            }
          }}
        />
      ) : null}
    </div>
  );
}
