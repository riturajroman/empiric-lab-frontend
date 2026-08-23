"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  adminEventsGallery,
  type AdminEventItem,
  type AdminEventCategory,
} from "@/lib/admin-api";
import {
  Button,
  Card,
  Field,
  Input,
  PageHeader,
  Select,
  Spinner,
} from "@/components/admin/ui";
import { AdminDraftStatus } from "@/components/admin/AdminDraftStatus";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import { SeoPanel } from "@/components/admin/SeoPanel";
import { ContentActions } from "@/components/admin/ContentActions";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import {
  CourseCtaEditor,
  HeroCtaEditor,
  parseCourseCta,
  parseHeroCta,
} from "@/components/admin/BlogCtaEditors";
import { bustCmsCache } from "@/lib/cms-revalidate";
import { contentJsonToHtml } from "@/lib/blog-content";
import { takeAdminDraftValue } from "@/lib/admin-editor-draft";
import { ensureAdminSession } from "@/lib/auth-session";
import { useAdminEditorDraft } from "@/hooks/useAdminEditorDraft";

type EventDraftState = { item: Partial<AdminEventItem>; content: string };

const EMPTY: Partial<AdminEventItem> = {
  title: "",
  slug: "",
  categoryId: "",
  status: "DRAFT",
  excerpt: "",
  location: "",
  eventDate: "",
};

type TabKey = "content" | "ctas" | "seo";

const TABS: { key: TabKey; label: string }[] = [
  { key: "content", label: "Content" },
  { key: "ctas", label: "CTAs" },
  { key: "seo", label: "SEO" },
];

export default function AdminEventEditorPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const isNew = params.id === "new";
  const draftKey = `event:${isNew ? "new" : String(params.id)}`;

  const initialNewDraft = useMemo(() => {
    if (!isNew) return null;
    return takeAdminDraftValue<EventDraftState>(draftKey);
  }, [isNew, draftKey]);

  const [tab, setTab] = useState<TabKey>("content");
  const [item, setItem] = useState<Partial<AdminEventItem>>(() => {
    if (initialNewDraft) {
      return { ...EMPTY, ...initialNewDraft.value.item };
    }
    return EMPTY;
  });
  const [content, setContent] = useState(() => {
    if (initialNewDraft) {
      return initialNewDraft.value.content ?? "";
    }
    return "";
  });
  const [categories, setCategories] = useState<AdminEventCategory[]>([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [hydrated, setHydrated] = useState(isNew);
  const draftRestoreToastedRef = useRef(false);
  const draftValue = useMemo<EventDraftState>(
    () => ({ item, content }),
    [item, content],
  );
  const {
    dirty,
    draftSavedAt,
    setBaseline,
    markSaved,
    noteRestored,
    persistNow,
  } = useAdminEditorDraft<EventDraftState>({
    draftKey,
    value: draftValue,
    hydrated,
    version: typeof item.version === "number" ? item.version : null,
  });

  useEffect(() => {
    adminEventsGallery
      .listCategories()
      .then((c) => setCategories(c))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (isNew) {
      if (initialNewDraft) {
        noteRestored({ item: EMPTY, content: "" }, initialNewDraft.updatedAt);
        if (!draftRestoreToastedRef.current) {
          draftRestoreToastedRef.current = true;
          toast.success("Restored your unsaved event draft.");
        }
      } else {
        setBaseline({ item: EMPTY, content: "" });
      }
      return;
    }
    let cancelled = false;
    adminEventsGallery
      .get(params.id)
      .then((data) => {
        if (cancelled) return;
        const serverState: EventDraftState = {
          item: data,
          content: contentJsonToHtml(data.contentJson),
        };
        const restored = takeAdminDraftValue<EventDraftState>(
          draftKey,
          typeof data.version === "number" ? data.version : null,
        );
        if (restored) {
          setItem(restored.value.item);
          setContent(restored.value.content ?? "");
          noteRestored(serverState, restored.updatedAt);
          if (!draftRestoreToastedRef.current) {
            draftRestoreToastedRef.current = true;
            toast.success(
              "Restored your unsaved event draft — click Save when ready.",
            );
          }
        } else {
          setItem(serverState.item);
          setContent(serverState.content);
          setBaseline(serverState);
        }
        setHydrated(true);
      })
      .catch(
        (err) =>
          !cancelled && toast.error(errorMessage(err, "Could not load event.")),
      )
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id, isNew]);

  async function handleSave() {
    if (!item.title) {
      toast.error("Title is required.");
      return;
    }
    setSaving(true);
    try {
      await ensureAdminSession();
      const payload = {
        title: item.title,
        slug: item.slug || undefined,
        categoryId: (item.categoryId as string) || null,
        excerpt: (item.excerpt as string) ?? "",
        eventDate: item.eventDate
          ? new Date(item.eventDate as string).toISOString()
          : null,
        location: (item.location as string) ?? "",
        status: item.status ?? "DRAFT",
        featuredMediaId: (item.featuredMediaId as string) || null,
        featuredImageAlt: (item.featuredImageAlt as string) ?? "",
        courseCtaJson: parseCourseCta(item.courseCtaJson),
        heroCtaJson: parseHeroCta(item.heroCtaJson),
        contentJson: { html: content },
      };
      if (isNew) {
        const created = await adminEventsGallery.create(payload);
        markSaved(draftValue);
        bustCmsCache();
        toast.success("Event created.");
        router.replace(`/admin/events-gallery/${created.id}`);
      } else {
        const updated = await adminEventsGallery.update(item.id as string, {
          ...payload,
          version: item.version as number,
        });
        const nextItem = {
          ...item,
          ...updated,
          featuredImageUrl:
            (updated as { featuredImageUrl?: string }).featuredImageUrl ??
            item.featuredImageUrl,
        };
        setItem(nextItem);
        markSaved({ item: nextItem, content });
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
    <div className="flex flex-col items-start gap-1">
      <AdminDraftStatus dirty={dirty} draftSavedAt={draftSavedAt} />
      <Button loading={saving} onClick={handleSave}>
        {isNew ? "Create event" : "Save changes"}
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

  const dateValue = item.eventDate
    ? new Date(item.eventDate).toISOString().slice(0, 10)
    : "";

  return (
    <div>
      <PageHeader
        title={isNew ? "New Event" : item.title || "Edit Event"}
        description={
          isNew
            ? "Create a new event in the Events Gallery."
            : `/${item.slug || ""}`
        }
        actions={
          <Link
            href="/admin/events-gallery"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft className="size-4" strokeWidth={2} /> Back to Events
            Gallery
          </Link>
        }
      />

      {!isNew && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex gap-2">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                  tab === t.key
                    ? "bg-[#0B1B33] text-white"
                    : "bg-white text-slate-600 hover:bg-slate-100 ring-1 ring-slate-200"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          {item.id && (
            <ContentActions
              item={item as AdminEventItem}
              client={adminEventsGallery}
              canManage={canManage}
              onChange={(updated) =>
                setItem((prev) => ({ ...prev, ...updated }))
              }
              onDeleted={() => router.replace("/admin/events-gallery")}
            />
          )}
        </div>
      )}

      {tab === "content" && (
        <div className="space-y-6">
          <Card className="space-y-4 p-5 sm:p-6">
            <h3 className="font-heading text-base font-bold text-slate-900">
              Basic Information
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Event Title" required className="sm:col-span-2">
                <Input
                  value={item.title || ""}
                  onChange={(e) => setItem({ ...item, title: e.target.value })}
                  placeholder="e.g. Global Agile Leadership Summit 2026"
                />
              </Field>

              <Field label="Slug (URL Path)">
                <Input
                  value={item.slug || ""}
                  onChange={(e) => setItem({ ...item, slug: e.target.value })}
                  placeholder="auto-generated-from-title"
                />
              </Field>

              <Field label="Category">
                <Select
                  value={(item.categoryId as string) || ""}
                  onChange={(e) =>
                    setItem({ ...item, categoryId: e.target.value || null })
                  }
                >
                  <option value="">No Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </Select>
              </Field>

              <Field label="Event Date">
                <Input
                  type="date"
                  value={dateValue}
                  onChange={(e) =>
                    setItem({
                      ...item,
                      eventDate: e.target.value
                        ? new Date(e.target.value).toISOString()
                        : null,
                    })
                  }
                />
              </Field>

              <Field label="Location / Venue">
                <Input
                  value={item.location || ""}
                  onChange={(e) =>
                    setItem({ ...item, location: e.target.value })
                  }
                  placeholder="e.g. Bengaluru, India · Hybrid or Virtual Masterclass"
                />
              </Field>

              <Field label="Short Excerpt" className="sm:col-span-2">
                <textarea
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary-700 focus:outline-hidden"
                  rows={3}
                  value={item.excerpt || ""}
                  onChange={(e) =>
                    setItem({ ...item, excerpt: e.target.value })
                  }
                  placeholder="Brief summary displayed on event cards and SEO preview..."
                />
              </Field>
            </div>
          </Card>

          <Card className="space-y-4 p-5 sm:p-6">
            <h3 className="font-heading text-base font-bold text-slate-900">
              Featured Image
            </h3>
            <div className="max-w-md">
              <MediaPickerField
                label="Event Photo / Banner"
                folder="resources"
                withAlt
                value={
                  item.featuredMediaId
                    ? {
                        id: item.featuredMediaId as string,
                        url: (item.featuredImageUrl as string) ?? "",
                        altText: (item.featuredImageAlt as string) ?? "",
                      }
                    : null
                }
                onChange={(asset) =>
                  setItem({
                    ...item,
                    featuredMediaId: asset?.id ?? null,
                    featuredImageUrl: asset?.url ?? "",
                    featuredImageAlt: asset?.altText ?? "",
                  })
                }
              />
              <Field label="Image Alt Text" className="mt-3">
                <Input
                  value={item.featuredImageAlt || ""}
                  onChange={(e) =>
                    setItem({ ...item, featuredImageAlt: e.target.value })
                  }
                  placeholder="Descriptive alt text for accessibility and SEO"
                />
              </Field>
            </div>
          </Card>

          <Card className="space-y-4 p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-heading text-base font-bold text-slate-900">
                  Event Story &amp; Recap Content
                </h3>
                <p className="text-xs text-slate-500">
                  Rich formatting, headings, lists, takeaways, and embedded
                  images.
                </p>
              </div>
            </div>
            <RichTextEditor
              value={content}
              onChange={setContent}
              mediaFolder="resources"
            />
          </Card>

          {saveButton}
        </div>
      )}

      {tab === "ctas" && (
        <div className="space-y-6">
          <Card className="space-y-4 p-5 sm:p-6">
            <h3 className="font-heading text-base font-bold text-slate-900">
              Inner Hero Action Buttons
            </h3>
            <p className="text-xs text-slate-500">
              Customize the two hero CTA buttons displayed at the top of the
              event inner page.
            </p>
            <HeroCtaEditor
              value={item.heroCtaJson}
              onChange={(heroCtaJson) => setItem({ ...item, heroCtaJson })}
            />
          </Card>

          <Card className="space-y-4 p-5 sm:p-6">
            <h3 className="font-heading text-base font-bold text-slate-900">
              Sidebar Recommended Course CTA
            </h3>
            <p className="text-xs text-slate-500">
              Showcase a relevant certification course card in the event
              sidebar.
            </p>
            <CourseCtaEditor
              value={item.courseCtaJson}
              onChange={(courseCtaJson) => setItem({ ...item, courseCtaJson })}
            />
          </Card>

          {saveButton}
        </div>
      )}

      {tab === "seo" && !isNew && (
        <div className="w-full space-y-4">
          <SeoPanel
            entityType="EventItem"
            entityId={(item.id as string) ?? null}
            pageHint="These settings power the public inner event page at `/events-gallery/[slug]`."
          />
        </div>
      )}
    </div>
  );
}
