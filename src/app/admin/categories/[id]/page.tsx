"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { adminCategories, type AdminCategory, type ContentStatus } from "@/lib/admin-api";
import { Button, Card, Field, Input, PageHeader, Select, Spinner, Textarea } from "@/components/admin/ui";
import { AdminDraftStatus } from "@/components/admin/AdminDraftStatus";
import { SeoPanel } from "@/components/admin/SeoPanel";
import { ContentActions } from "@/components/admin/ContentActions";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import {
  AvatarListEditor,
  CategoryHeroStatsEditor,
  FeatureListEditor,
  LeadStatsEditor,
  MentorshipCtaEditor,
} from "@/components/admin/CategoryStructuredFields";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { bustCmsCache } from "@/lib/cms-revalidate";
import { takeAdminDraftValue } from "@/lib/admin-editor-draft";
import { ensureAdminSession } from "@/lib/auth-session";
import { useAdminEditorDraft } from "@/hooks/useAdminEditorDraft";

type TabKey = "identity" | "hero" | "courses" | "mentorship" | "form" | "seo";

const TABS: { key: TabKey; label: string }[] = [
  { key: "identity", label: "Identity" },
  { key: "hero", label: "Hero" },
  { key: "courses", label: "Courses" },
  { key: "mentorship", label: "Mentorship CTA" },
  { key: "form", label: "Form section" },
  { key: "seo", label: "SEO" },
];

const EMPTY: Partial<AdminCategory> = {
  name: "",
  slug: "",
  description: "",
  heroHeading: "",
  heroSubtext: "",
  enrolledLabel: "",
  enrolledAvatarsJson: [],
  heroFeaturesJson: [],
  primaryCtaLabel: "",
  primaryCtaHref: "/contact-us",
  secondaryCtaLabel: "",
  secondaryCtaHref: "#courses",
  heroImageUrl: "",
  heroImageAlt: "",
  heroStatsJson: [],
  mentorshipCtaJson: {},
  leadHeading: "",
  leadStatsJson: [],
  status: "DRAFT",
};

export default function AdminCategoryEditorPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const isNew = params.id === "new";

  const [tab, setTab] = useState<TabKey>("identity");
  const [item, setItem] = useState<Partial<AdminCategory>>(EMPTY);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [hydrated, setHydrated] = useState(isNew);
  const draftRestoreToastedRef = useRef(false);
  const draftKey = `category:${isNew ? "new" : String(params.id)}`;
  const { dirty, draftSavedAt, setBaseline, markSaved, noteRestored, persistNow } = useAdminEditorDraft<
    Partial<AdminCategory>
  >({
    draftKey,
    value: item,
    hydrated,
    version: typeof item.version === "number" ? item.version : null,
  });

  useEffect(() => {
    if (isNew) {
      const timer = window.setTimeout(() => {
        const restored = takeAdminDraftValue<Partial<AdminCategory>>(draftKey);
        if (restored) {
          setItem({ ...EMPTY, ...restored.value });
          noteRestored(EMPTY, restored.updatedAt);
          if (!draftRestoreToastedRef.current) {
            draftRestoreToastedRef.current = true;
            toast.success("Restored your unsaved category draft.");
          }
        } else {
          setBaseline(EMPTY);
        }
        setHydrated(true);
      }, 0);
      return () => window.clearTimeout(timer);
    }
    let cancelled = false;
    adminCategories
      .get(params.id)
      .then((data) => {
        if (cancelled) return;
        const restored = takeAdminDraftValue<Partial<AdminCategory>>(
          draftKey,
          typeof data.version === "number" ? data.version : null,
        );
        if (restored) {
          setItem(restored.value);
          noteRestored(data, restored.updatedAt);
          if (!draftRestoreToastedRef.current) {
            draftRestoreToastedRef.current = true;
            toast.success("Restored your unsaved category draft — click Save when ready.");
          }
        } else {
          setItem(data);
          setBaseline(data);
        }
        setHydrated(true);
      })
      .catch((err) => !cancelled && toast.error(errorMessage(err, "Could not load category.")))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id, isNew]);

  async function handleSave() {
    if (!item.name) {
      toast.error("Name is required.");
      setTab("identity");
      return;
    }
    setSaving(true);
    try {
      await ensureAdminSession();
      const payload = {
        name: item.name,
        slug: item.slug || undefined,
        description: item.description ?? null,
        heroHeading: item.heroHeading ?? null,
        heroSubtext: item.heroSubtext ?? null,
        enrolledAvatarsJson: item.enrolledAvatarsJson ?? [],
        enrolledLabel: item.enrolledLabel ?? null,
        heroFeaturesJson: item.heroFeaturesJson ?? [],
        primaryCtaLabel: item.primaryCtaLabel ?? null,
        primaryCtaHref: item.primaryCtaHref ?? null,
        secondaryCtaLabel: item.secondaryCtaLabel ?? null,
        secondaryCtaHref: item.secondaryCtaHref ?? null,
        heroImageUrl: item.heroImageUrl ?? null,
        heroImageAlt: item.heroImageAlt ?? null,
        heroStatsJson: item.heroStatsJson ?? [],
        mentorshipCtaJson: item.mentorshipCtaJson ?? {},
        leadHeading: item.leadHeading ?? null,
        leadStatsJson: item.leadStatsJson ?? [],
        status: item.status,
      };

      if (isNew) {
        const created = await adminCategories.create(payload);
        markSaved(item);
        bustCmsCache();
        toast.success("Category created.");
        router.replace(`/admin/categories/${created.id}`);
      } else {
        const updated = await adminCategories.update(item.id as string, {
          ...payload,
          version: item.version as number,
        });
        setItem(updated);
        markSaved(updated);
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

  const saveButton = canManage ? (
    <div className="flex flex-col items-end gap-1">
      <AdminDraftStatus dirty={dirty} draftSavedAt={draftSavedAt} />
      <Button loading={saving} onClick={handleSave}>
        {isNew ? "Create category" : "Save changes"}
      </Button>
    </div>
  ) : null;

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

function toSlug(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

  const courseCount = Array.isArray(item.courses) ? item.courses.length : 0;
  const publicPath = item.slug ? `/${item.slug}` : "/category";

  return (
    <div>
      <PageHeader
        title={isNew ? ((item.name as string) || "New Category") : ((item.name as string) || "Category")}
        description={publicPath}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {!isNew && item.id ? (
              <ContentActions
                item={item as AdminCategory}
                client={adminCategories}
                canManage={canManage}
                onChange={setItem}
                onDeleted={() => router.push("/admin/categories")}
                deleteBlockedReason={
                  courseCount >= 1
                    ? `Cannot delete — ${courseCount} course(s) still use this category. Move those courses to another category first.`
                    : null
                }
              />
            ) : null}
            {saveButton}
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
          <p className="mt-1 text-xs text-slate-500">Name, slug, status, and mega-menu description.</p>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Name" required className="sm:col-span-2">
              <Input
                value={(item.name as string) ?? ""}
                onChange={(e) => {
                  const name = e.target.value;
                  setItem((p) => ({
                    ...p,
                    name,
                    ...(isNew || !p.slug ? { slug: toSlug(name) } : {}),
                  }));
                }}
                disabled={!canManage}
              />
            </Field>
            <Field label="Slug" hint="Leave blank to auto-generate from the name.">
              <Input
                value={(item.slug as string) ?? ""}
                onChange={(e) => setItem((p) => ({ ...p, slug: toSlug(e.target.value) }))}
                disabled={!canManage}
              />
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
            <Field label="Description" className="sm:col-span-2" hint="Used in navigation / mega menu.">
              <Textarea
                value={(item.description as string) ?? ""}
                onChange={(e) => setItem((p) => ({ ...p, description: e.target.value }))}
                disabled={!canManage}
              />
            </Field>
          </div>
        </Card>
      ) : null}

      {tab === "hero" ? (
        <Card>
          <h3 className="font-heading text-sm font-bold text-slate-900">Hero section</h3>
          <p className="mt-1 text-xs text-slate-500">
            Top of <code className="rounded bg-slate-100 px-1">{publicPath}</code> — heading, proof, features, CTAs,
            image, stats.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Heading" className="sm:col-span-2">
              <Input
                value={(item.heroHeading as string) ?? ""}
                onChange={(e) => setItem((p) => ({ ...p, heroHeading: e.target.value }))}
                disabled={!canManage}
              />
            </Field>
            <Field label="Subtext" className="sm:col-span-2">
              <Textarea
                value={(item.heroSubtext as string) ?? ""}
                onChange={(e) => setItem((p) => ({ ...p, heroSubtext: e.target.value }))}
                disabled={!canManage}
              />
            </Field>
            <Field label="Enrolled label" className="sm:col-span-2">
              <Input
                value={(item.enrolledLabel as string) ?? ""}
                onChange={(e) => setItem((p) => ({ ...p, enrolledLabel: e.target.value }))}
                disabled={!canManage}
                placeholder="144,000+ Enrolled"
              />
            </Field>
            <div className="sm:col-span-2">
              <AvatarListEditor
                value={item.enrolledAvatarsJson}
                onChange={(next) => setItem((p) => ({ ...p, enrolledAvatarsJson: next }))}
                disabled={!canManage}
              />
            </div>
            <div className="sm:col-span-2">
              <FeatureListEditor
                label="Feature checklist"
                value={item.heroFeaturesJson}
                onChange={(next) => setItem((p) => ({ ...p, heroFeaturesJson: next }))}
                disabled={!canManage}
              />
            </div>
            <Field label="Primary CTA label">
              <Input
                value={(item.primaryCtaLabel as string) ?? ""}
                onChange={(e) => setItem((p) => ({ ...p, primaryCtaLabel: e.target.value }))}
                disabled={!canManage}
              />
            </Field>
            <Field label="Primary CTA link">
              <Input
                value={(item.primaryCtaHref as string) ?? ""}
                onChange={(e) => setItem((p) => ({ ...p, primaryCtaHref: e.target.value }))}
                disabled={!canManage}
              />
            </Field>
            <Field label="Secondary CTA label">
              <Input
                value={(item.secondaryCtaLabel as string) ?? ""}
                onChange={(e) => setItem((p) => ({ ...p, secondaryCtaLabel: e.target.value }))}
                disabled={!canManage}
              />
            </Field>
            <Field label="Secondary CTA link">
              <Input
                value={(item.secondaryCtaHref as string) ?? ""}
                onChange={(e) => setItem((p) => ({ ...p, secondaryCtaHref: e.target.value }))}
                disabled={!canManage}
              />
            </Field>
            <div className="sm:col-span-2">
              <MediaPickerField
                label="Hero image"
                folder="course-categories"
                value={
                  item.heroImageUrl ? { id: String(item.heroImageUrl), url: String(item.heroImageUrl) } : null
                }
                onChange={(asset) => setItem((p) => ({ ...p, heroImageUrl: asset?.url ?? "" }))}
              />
            </div>
            <Field label="Hero image alt" className="sm:col-span-2">
              <Input
                value={(item.heroImageAlt as string) ?? ""}
                onChange={(e) => setItem((p) => ({ ...p, heroImageAlt: e.target.value }))}
                disabled={!canManage}
              />
            </Field>
            <div className="sm:col-span-2">
              <CategoryHeroStatsEditor
                value={item.heroStatsJson}
                onChange={(next) => setItem((p) => ({ ...p, heroStatsJson: next }))}
                disabled={!canManage}
              />
            </div>
          </div>
        </Card>
      ) : null}

      {tab === "courses" ? (
        <Card>
          <h3 className="font-heading text-sm font-bold text-slate-900">Courses grid</h3>
          <p className="mt-1 text-xs text-slate-500">
            Not edited here — published courses assigned to this category appear automatically on{" "}
            <code className="rounded bg-slate-100 px-1">{publicPath}</code>.
          </p>
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-5">
            <p className="text-sm text-slate-700">
              {isNew
                ? "Save this category first, then assign courses under Courses."
                : `${courseCount} course${courseCount === 1 ? "" : "s"} linked to this category.`}
            </p>
            <Link
              href="/admin/courses"
              className="mt-3 inline-flex text-sm font-semibold text-primary-700 hover:underline"
            >
              Manage courses →
            </Link>
          </div>
        </Card>
      ) : null}

      {tab === "mentorship" ? (
        <Card>
          <h3 className="font-heading text-sm font-bold text-slate-900">Mentorship CTA</h3>
          <p className="mt-1 text-xs text-slate-500">Blue banner between courses and the query form.</p>
          <div className="mt-4">
            <MentorshipCtaEditor
              value={item.mentorshipCtaJson}
              onChange={(next) => setItem((p) => ({ ...p, mentorshipCtaJson: next }))}
              disabled={!canManage}
            />
          </div>
        </Card>
      ) : null}

      {tab === "form" ? (
        <Card>
          <h3 className="font-heading text-sm font-bold text-slate-900">Form section — left content</h3>
          <p className="mt-1 text-xs text-slate-500">
            Heading + icon stats beside the General Enquiry form. Form field labels are shared from Blog → Form
            section; only this left content is per-category.
          </p>
          <div className="mt-4 space-y-4">
            <Field label="Left heading">
              <Input
                value={(item.leadHeading as string) ?? ""}
                onChange={(e) => setItem((p) => ({ ...p, leadHeading: e.target.value }))}
                disabled={!canManage}
                placeholder="We have successfully served"
              />
            </Field>
            <LeadStatsEditor
              value={item.leadStatsJson}
              onChange={(next) => setItem((p) => ({ ...p, leadStatsJson: next }))}
              disabled={!canManage}
            />
          </div>
        </Card>
      ) : null}

      {tab === "seo" ? (
        <SeoPanel
          entityType="CourseCategory"
          entityId={isNew ? null : ((item.id as string) ?? null)}
          pageHint="Applies to the public category page at /{slug} — search title, description, keywords, Open Graph, Twitter, robots, and optional JSON-LD."
        />
      ) : null}

      {canManage && tab !== "seo" ? <div className="mt-6">{saveButton}</div> : null}
    </div>
  );
}
