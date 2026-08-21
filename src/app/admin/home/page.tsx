"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Plus, Trash2, RotateCcw } from "lucide-react";
import {
  adminHome,
  type AdminHomeHero,
  type AdminHomeWhoWeAre,
  type ContentStatus,
} from "@/lib/admin-api";
import {
  Button,
  Card,
  Field,
  Input,
  PageHeader,
  Pagination,
  Select,
  Spinner,
  Textarea,
} from "@/components/admin/ui";
import { AdminDraftStatus } from "@/components/admin/AdminDraftStatus";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import { IconPickerField } from "@/components/admin/IconPickerField";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import CmsRichHtml from "@/components/ui/CmsRichHtml";
import { SeoPanel } from "@/components/admin/SeoPanel";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { bustCmsCache } from "@/lib/cms-revalidate";
import {
  AvatarListEditor,
  CardHighlightsEditor,
  FeatureListEditor,
  HeroStatsEditor,
  ParagraphListEditor,
  StatusSelect,
  StringListEditor,
} from "@/components/admin/HomeStructuredFields";
import { takeAdminDraftValue } from "@/lib/admin-editor-draft";
import { ensureAdminSession } from "@/lib/auth-session";
import { useAdminEditorDraft } from "@/hooks/useAdminEditorDraft";

type TabKey =
  | "hero"
  | "seo"
  | "who-we-are"
  | "client-logos"
  | "stats"
  | "team"
  | "experts"
  | "testimonials"
  | "training-partners";

const TABS: { key: TabKey; label: string }[] = [
  { key: "hero", label: "Hero" },
  { key: "seo", label: "SEO" },
  { key: "who-we-are", label: "Who We Are" },
  { key: "client-logos", label: "Client Logos" },
  { key: "stats", label: "Stats" },
  { key: "team", label: "Team" },
  { key: "experts", label: "Experts" },
  { key: "testimonials", label: "Testimonials" },
  { key: "training-partners", label: "Training Partners" },
];

export default function AdminHomePage() {
  const [tab, setTab] = useState<TabKey>("hero");

  return (
    <div>
      <PageHeader
        title="Home Page"
        description="Edit every homepage section with image uploads and live previews — no JSON editing required."
      />
      <div className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
              tab === t.key
                ? "bg-primary-700 text-white"
                : "bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "hero" ? <HeroEditor /> : null}
      {tab === "seo" ? <HomeSeoEditor /> : null}
      {tab === "who-we-are" ? <WhoWeAreEditor /> : null}
      {tab === "client-logos" ? (
        <CollectionEditor
          key="client-logos"
          collection="client-logos"
          title="Client Logos"
          kind="client-logo"
          pageSize={2}
        />
      ) : null}
      {tab === "stats" ? (
        <CollectionEditor
          key="stats"
          collection="stats"
          title="Stats"
          kind="stat"
          pageSize={2}
        />
      ) : null}
      {tab === "team" ? (
        <CollectionEditor
          key="team"
          collection="team"
          title="Team"
          kind="person"
          pageSize={1}
        />
      ) : null}
      {tab === "experts" ? (
        <CollectionEditor
          key="experts"
          collection="experts"
          title="Experts"
          kind="person"
          pageSize={1}
        />
      ) : null}
      {tab === "testimonials" ? (
        <CollectionEditor
          key="testimonials"
          collection="testimonials"
          title="Testimonials"
          kind="testimonial"
          pageSize={2}
        />
      ) : null}
      {tab === "training-partners" ? (
        <CollectionEditor
          key="training-partners"
          collection="training-partners"
          title="Training Partners"
          kind="partner"
          pageSize={4}
        />
      ) : null}
    </div>
  );
}

function HeroEditor() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const [hero, setHero] = useState<AdminHomeHero | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const draftRestoreToastedRef = useRef(false);
  const draftKey = "home:hero";
  const {
    dirty,
    draftSavedAt,
    setBaseline,
    markSaved,
    noteRestored,
    persistNow,
  } = useAdminEditorDraft<AdminHomeHero | null>({
    draftKey,
    value: hero,
    hydrated,
    version: typeof hero?.version === "number" ? hero.version : null,
  });

  useEffect(() => {
    let cancelled = false;
    adminHome
      .getHero()
      .then((data) => {
        if (cancelled) return;
        const restored = takeAdminDraftValue<AdminHomeHero>(
          draftKey,
          typeof data.version === "number" ? data.version : null,
        );
        if (restored) {
          setHero(restored.value);
          noteRestored(data, restored.updatedAt);
          if (!draftRestoreToastedRef.current) {
            draftRestoreToastedRef.current = true;
            toast.success("Restored your unsaved Home hero draft.");
          }
        } else {
          setHero(data);
          setBaseline(data);
        }
        setHydrated(true);
      })
      .catch(
        (err) =>
          !cancelled &&
          toast.error(errorMessage(err, "Could not load hero section.")),
      )
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSave() {
    if (!hero) return;
    setSaving(true);
    try {
      await ensureAdminSession();
      const updated = await adminHome.updateHero(hero.id, {
        eyebrow: hero.eyebrow,
        heading: hero.heading,
        subtext: hero.subtext,
        ctaLabel: hero.ctaLabel,
        ctaHref: hero.ctaHref,
        trustedLabel: hero.trustedLabel,
        trustedAvatarsJson: hero.trustedAvatarsJson,
        statsJson: hero.statsJson,
        status: hero.status,
        version: hero.version,
      });
      setHero(updated);
      markSaved(updated);
      bustCmsCache();
      toast.success("Hero saved.");
    } catch (err) {
      persistNow();
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading || !hero) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Eyebrow">
            <Input
              value={(hero.eyebrow as string) ?? ""}
              onChange={(e) => setHero({ ...hero, eyebrow: e.target.value })}
              disabled={!canManage}
            />
          </Field>
          <Field label="Status">
            <StatusSelect
              value={(hero.status as ContentStatus) ?? "PUBLISHED"}
              onChange={(v) => setHero({ ...hero, status: v })}
              disabled={!canManage}
            />
          </Field>
          <Field label="Heading" className="sm:col-span-2">
            <Input
              value={(hero.heading as string) ?? ""}
              onChange={(e) => setHero({ ...hero, heading: e.target.value })}
              disabled={!canManage}
            />
          </Field>
          <Field
            label="Subtext"
            className="sm:col-span-2"
            hint="Short supporting line under the headline"
          >
            <Textarea
              value={(hero.subtext as string) ?? ""}
              onChange={(e) => setHero({ ...hero, subtext: e.target.value })}
              disabled={!canManage}
            />
          </Field>
          <Field label="CTA label">
            <Input
              value={(hero.ctaLabel as string) ?? ""}
              onChange={(e) => setHero({ ...hero, ctaLabel: e.target.value })}
              disabled={!canManage}
            />
          </Field>
          <Field label="CTA link">
            <Input
              value={(hero.ctaHref as string) ?? ""}
              onChange={(e) => setHero({ ...hero, ctaHref: e.target.value })}
              disabled={!canManage}
            />
          </Field>
          <Field label="Trusted-by label" className="sm:col-span-2">
            <Input
              value={(hero.trustedLabel as string) ?? ""}
              onChange={(e) =>
                setHero({ ...hero, trustedLabel: e.target.value })
              }
              disabled={!canManage}
            />
          </Field>
          <AvatarListEditor
            value={hero.trustedAvatarsJson}
            onChange={(v) => setHero({ ...hero, trustedAvatarsJson: v })}
            disabled={!canManage}
          />
          <HeroStatsEditor
            value={hero.statsJson}
            onChange={(v) => setHero({ ...hero, statsJson: v })}
            disabled={!canManage}
          />
        </div>
      </Card>
      {canManage ? (
        <div className="flex flex-col items-start gap-1">
          <AdminDraftStatus dirty={dirty} draftSavedAt={draftSavedAt} />
          <Button loading={saving} onClick={handleSave}>
            Save hero
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function HomeSeoEditor() {
  const toast = useToast();
  const [heroId, setHeroId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    adminHome
      .getHero()
      .then((data) => {
        if (!cancelled) setHeroId(data.id);
      })
      .catch(
        (err) =>
          !cancelled &&
          toast.error(errorMessage(err, "Could not load home SEO.")),
      )
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <SeoPanel
        entityType="HomeHero"
        entityId={heroId}
        pageHint="These settings power the public homepage at `/` (app/page.tsx) — title, description, Open Graph, Twitter, keywords, robots, and optional JSON-LD."
      />
    </div>
  );
}

function WhoWeAreEditor() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const [data, setData] = useState<AdminHomeWhoWeAre | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const draftRestoreToastedRef = useRef(false);
  const draftKey = "home:who-we-are";
  const {
    dirty,
    draftSavedAt,
    setBaseline,
    markSaved,
    noteRestored,
    persistNow,
  } = useAdminEditorDraft<AdminHomeWhoWeAre | null>({
    draftKey,
    value: data,
    hydrated,
    version: typeof data?.version === "number" ? data.version : null,
  });

  useEffect(() => {
    let cancelled = false;
    adminHome
      .getWhoWeAre()
      .then((res) => {
        if (cancelled) return;
        const restored = takeAdminDraftValue<AdminHomeWhoWeAre>(
          draftKey,
          typeof res.version === "number" ? res.version : null,
        );
        if (restored) {
          setData(restored.value);
          noteRestored(res, restored.updatedAt);
          if (!draftRestoreToastedRef.current) {
            draftRestoreToastedRef.current = true;
            toast.success("Restored your unsaved Who We Are draft.");
          }
        } else {
          setData(res);
          setBaseline(res);
        }
        setHydrated(true);
      })
      .catch(
        (err) =>
          !cancelled &&
          toast.error(errorMessage(err, "Could not load section.")),
      )
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSave() {
    if (!data) return;
    setSaving(true);
    try {
      await ensureAdminSession();
      const updated = await adminHome.updateWhoWeAre(data.id, {
        eyebrow: data.eyebrow,
        heading: data.heading,
        paragraphsJson: data.paragraphsJson,
        featuresHeading: data.featuresHeading,
        featuresJson: data.featuresJson,
        ctaLabel: data.ctaLabel,
        ctaHref: data.ctaHref,
        primaryImageId: data.primaryImageId,
        secondaryImageId: data.secondaryImageId,
        status: data.status,
        version: data.version,
      });
      setData(updated);
      markSaved(updated);
      bustCmsCache();
      toast.success("Who We Are saved.");
    } catch (err) {
      persistNow();
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading || !data) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Eyebrow">
            <Input
              value={(data.eyebrow as string) ?? ""}
              onChange={(e) => setData({ ...data, eyebrow: e.target.value })}
              disabled={!canManage}
            />
          </Field>
          <Field label="Status">
            <StatusSelect
              value={(data.status as ContentStatus) ?? "PUBLISHED"}
              onChange={(v) => setData({ ...data, status: v })}
              disabled={!canManage}
            />
          </Field>
          <Field label="Heading" className="sm:col-span-2">
            <Input
              value={(data.heading as string) ?? ""}
              onChange={(e) => setData({ ...data, heading: e.target.value })}
              disabled={!canManage}
            />
          </Field>
          <ParagraphListEditor
            label="Paragraphs"
            value={data.paragraphsJson}
            onChange={(v) => setData({ ...data, paragraphsJson: v })}
            disabled={!canManage}
          />
          <Field label="Features heading" className="sm:col-span-2">
            <Input
              value={(data.featuresHeading as string) ?? ""}
              onChange={(e) =>
                setData({ ...data, featuresHeading: e.target.value })
              }
              disabled={!canManage}
            />
          </Field>
          <FeatureListEditor
            label="Features"
            value={data.featuresJson}
            onChange={(v) => setData({ ...data, featuresJson: v })}
            disabled={!canManage}
          />
          <Field label="CTA label">
            <Input
              value={(data.ctaLabel as string) ?? ""}
              onChange={(e) => setData({ ...data, ctaLabel: e.target.value })}
              disabled={!canManage}
            />
          </Field>
          <Field label="CTA link">
            <Input
              value={(data.ctaHref as string) ?? ""}
              onChange={(e) => setData({ ...data, ctaHref: e.target.value })}
              disabled={!canManage}
            />
          </Field>
          <MediaPickerField
            label="Primary image"
            disabled={!canManage}
            value={
              data.primaryImageId
                ? {
                    id: data.primaryImageId as string,
                    url: (data.primaryImageUrl as string) || "",
                  }
                : null
            }
            onChange={(asset) =>
              setData({
                ...data,
                primaryImageId: asset?.id ?? null,
                primaryImageUrl: asset?.url ?? null,
              })
            }
          />
          <MediaPickerField
            label="Secondary image"
            disabled={!canManage}
            value={
              data.secondaryImageId
                ? {
                    id: data.secondaryImageId as string,
                    url: (data.secondaryImageUrl as string) || "",
                  }
                : null
            }
            onChange={(asset) =>
              setData({
                ...data,
                secondaryImageId: asset?.id ?? null,
                secondaryImageUrl: asset?.url ?? null,
              })
            }
          />
        </div>
      </Card>
      {canManage ? (
        <div className="flex flex-col items-start gap-1">
          <AdminDraftStatus dirty={dirty} draftSavedAt={draftSavedAt} />
          <Button loading={saving} onClick={handleSave}>
            Save Who We Are
          </Button>
        </div>
      ) : null}
    </div>
  );
}

// ---- Collection editors ----

type CollectionKind =
  | "client-logo"
  | "stat"
  | "person"
  | "testimonial"
  | "partner";
type CollectionItem = {
  id: string;
  order?: number;
  status?: ContentStatus;
  deletedAt?: string | null;
  name?: string;
  label?: string;
  value?: string;
  icon?: string;
  variant?: string;
  mediaId?: string | null;
  url?: string | null;
  photoMediaId?: string | null;
  photoUrl?: string | null;
  logoMediaId?: string | null;
  logoUrl?: string | null;
  avatarMediaId?: string | null;
  avatarUrl?: string | null;
  currentRole?: string | null;
  qualification?: string | null;
  experience?: string | null;
  linkedInUrl?: string | null;
  about?: string | null;
  expertiseJson?: unknown;
  workedWithLabel?: string | null;
  highlightsJson?: unknown;
  quote?: string | null;
  role?: string | null;
  linkedinHref?: string | null;
} & Record<string, unknown>;

function CollectionEditor({
  collection,
  title,
  kind,
  pageSize,
}: {
  collection: string;
  title: string;
  kind: CollectionKind;
  /** Items per page — heavy person cards use 1; lighter cards use more. */
  pageSize: number;
}) {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const [items, setItems] = useState<CollectionItem[]>([]);
  const [drafts, setDrafts] = useState<Record<string, CollectionItem>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showTrash, setShowTrash] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const draftKey = `home:collection:${collection}:p${page}:trash${showTrash ? 1 : 0}`;
  const {
    dirty,
    draftSavedAt,
    setBaseline,
    markSaved,
    noteRestored,
    persistNow,
  } = useAdminEditorDraft<Record<string, CollectionItem>>({
    draftKey,
    value: drafts,
    hydrated,
  });

  const load = useCallback(
    async (trashed: boolean, pageNum: number) => {
      setLoading(true);
      setHydrated(false);
      try {
        const res = await adminHome.listCollection<CollectionItem>(collection, {
          trashed,
          page: pageNum,
          pageSize,
        });
        setItems(res.items);
        setTotal(res.total);
        const next: Record<string, CollectionItem> = {};
        for (const item of res.items) next[item.id] = item;
        const key = `home:collection:${collection}:p${pageNum}:trash${trashed ? 1 : 0}`;
        const restored =
          takeAdminDraftValue<Record<string, CollectionItem>>(key);
        if (restored && Object.keys(restored.value).length > 0) {
          setDrafts({ ...next, ...restored.value });
          noteRestored(next, restored.updatedAt);
        } else {
          setDrafts(next);
          setBaseline(next);
        }
        setHydrated(true);
        // If current page is empty after a delete, step back.
        const maxPage = Math.max(1, Math.ceil(res.total / pageSize));
        if (pageNum > maxPage) {
          setPage(maxPage);
        }
      } catch (err) {
        toast.error(errorMessage(err, "Could not load."));
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [collection, pageSize],
  );

  useEffect(() => {
    let cancelled = false;
    async function fetchList() {
      setLoading(true);
      setHydrated(false);
      try {
        const res = await adminHome.listCollection<CollectionItem>(collection, {
          trashed: showTrash,
          page,
          pageSize,
        });
        if (cancelled) return;
        setItems(res.items);
        setTotal(res.total);
        const next: Record<string, CollectionItem> = {};
        for (const item of res.items) next[item.id] = item;
        const key = `home:collection:${collection}:p${page}:trash${showTrash ? 1 : 0}`;
        const restored =
          takeAdminDraftValue<Record<string, CollectionItem>>(key);
        if (restored && Object.keys(restored.value).length > 0) {
          setDrafts({ ...next, ...restored.value });
          noteRestored(next, restored.updatedAt);
        } else {
          setDrafts(next);
          setBaseline(next);
        }
        setHydrated(true);
        const maxPage = Math.max(1, Math.ceil(res.total / pageSize));
        if (page > maxPage) {
          setPage(maxPage);
        }
      } catch (err) {
        if (!cancelled) toast.error(errorMessage(err, "Could not load."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchList();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collection, pageSize, showTrash, page]);

  function patchDraft(id: string, patch: Partial<CollectionItem>) {
    setDrafts((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }));
  }

  async function handleAdd() {
    setCreating(true);
    try {
      await adminHome.createCollectionItem<CollectionItem>(collection, {
        ...(kind === "stat"
          ? { label: "New stat", value: "0", variant: "solid" }
          : kind === "testimonial"
            ? { name: "New student", quote: "Student feedback quote" }
            : { name: "New item" }),
        order: total,
        status: "PUBLISHED",
      });
      toast.success("Added.");
      const lastPage = Math.max(1, Math.ceil((total + 1) / pageSize));
      if (page === lastPage) {
        await load(false, lastPage);
      } else {
        setPage(lastPage);
      }
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setCreating(false);
    }
  }

  async function handleSaveItem(id: string) {
    const draft = drafts[id];
    if (!draft) return;
    setSavingId(id);
    try {
      await ensureAdminSession();
      const payload = payloadForKind(kind, draft, collection);
      const updated = await adminHome.updateCollectionItem<CollectionItem>(
        collection,
        id,
        payload,
      );
      setItems((prev) => prev.map((i) => (i.id === id ? updated : i)));
      setDrafts((prev) => {
        const next = { ...prev, [id]: updated };
        markSaved(next);
        return next;
      });
      bustCmsCache();
      toast.success("Saved.");
    } catch (err) {
      persistNow();
      toast.error(errorMessage(err));
    } finally {
      setSavingId(null);
    }
  }

  async function handleDelete(id: string) {
    try {
      await adminHome.softDeleteCollectionItem(collection, id);
      bustCmsCache();
      toast.success("Moved to trash.");
      await load(showTrash, page);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  async function handleRestore(id: string) {
    try {
      await adminHome.restoreCollectionItem(collection, id);
      toast.success("Restored.");
      await load(showTrash, page);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  async function handlePermanentDelete(id: string) {
    if (!window.confirm("Permanently delete this item? This cannot be undone."))
      return;
    try {
      await adminHome.permanentDeleteCollectionItem(collection, id);
      toast.success("Permanently deleted.");
      await load(showTrash, page);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  if (loading && items.length === 0) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={showTrash}
            onChange={(e) => {
              setShowTrash(e.target.checked);
              setPage(1);
            }}
            className="size-4 cursor-pointer rounded border-slate-300 text-primary-700"
          />
          Show trash
        </label>
        <div className="flex items-center gap-3">
          <AdminDraftStatus dirty={dirty} draftSavedAt={draftSavedAt} />
          <span className="text-xs text-slate-500">
            {total} item{total === 1 ? "" : "s"} · {pageSize} per page
          </span>
          {canManage && !showTrash ? (
            <Button variant="secondary" loading={creating} onClick={handleAdd}>
              <Plus className="size-4" /> Add {title.toLowerCase()}
            </Button>
          ) : null}
        </div>
      </div>

      <div className={`space-y-4 ${loading ? "opacity-60" : ""}`}>
        {items.length === 0 ? (
          <p className="text-sm text-slate-400">
            {showTrash ? "Trash is empty." : "Nothing here."}
          </p>
        ) : null}
        {items.map((item) => {
          const draft = drafts[item.id] ?? item;
          return (
            <Card key={item.id}>
              <CollectionItemFields
                kind={kind}
                collection={collection}
                draft={draft}
                canManage={canManage && !showTrash}
                onChange={(patch) => patchDraft(item.id, patch)}
              />
              {canManage ? (
                <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                  {showTrash ? (
                    <>
                      <Button
                        variant="ghost"
                        onClick={() => handleRestore(item.id)}
                      >
                        <RotateCcw className="size-3.5" /> Restore
                      </Button>
                      <Button
                        variant="ghost"
                        className="text-red-600 hover:bg-red-50"
                        onClick={() => handlePermanentDelete(item.id)}
                      >
                        <Trash2 className="size-3.5" /> Delete forever
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        loading={savingId === item.id}
                        onClick={() => handleSaveItem(item.id)}
                      >
                        Save
                      </Button>
                      <Button
                        variant="ghost"
                        className="text-red-600 hover:bg-red-50"
                        onClick={() => handleDelete(item.id)}
                      >
                        <Trash2 className="size-3.5" /> Delete
                      </Button>
                    </>
                  )}
                </div>
              ) : null}
            </Card>
          );
        })}
      </div>

      <Pagination
        page={page}
        pageSize={pageSize}
        total={total}
        onPageChange={setPage}
      />
    </div>
  );
}

function payloadForKind(
  kind: CollectionKind,
  draft: CollectionItem,
  collection?: string,
): Partial<CollectionItem> {
  const base = {
    order: Number(draft.order ?? 0),
    status: draft.status ?? "PUBLISHED",
  };
  switch (kind) {
    case "client-logo":
      return {
        ...base,
        name: draft.name ?? "",
        mediaId: draft.mediaId ?? null,
      };
    case "stat":
      return {
        ...base,
        label: draft.label ?? "",
        value: draft.value ?? "",
        icon: draft.icon ?? "",
        variant: draft.variant ?? "solid",
      };
    case "person":
      return {
        ...base,
        name: draft.name ?? "",
        photoMediaId: draft.photoMediaId ?? null,
        currentRole: draft.currentRole ?? "",
        qualification: draft.qualification ?? "",
        experience: draft.experience ?? "",
        ...(collection === "experts"
          ? {}
          : { linkedInUrl: draft.linkedInUrl ?? "" }),
        about: draft.about ?? "",
        expertiseJson: draft.expertiseJson ?? [],
        workedWithLabel: draft.workedWithLabel ?? "",
        highlightsJson: Array.isArray(draft.highlightsJson)
          ? draft.highlightsJson
              .filter((v): v is string => typeof v === "string")
              .map((v) => v.trim())
              .filter(Boolean)
              .slice(0, 4)
          : [],
      };
    case "testimonial":
      return {
        ...base,
        name: draft.name ?? "",
        quote: draft.quote ?? "",
        role: draft.role ?? "",
        linkedinHref: draft.linkedinHref ?? "",
        avatarMediaId: draft.avatarMediaId ?? null,
      };
    case "partner":
      return {
        ...base,
        name: draft.name ?? "",
        logoMediaId: draft.logoMediaId ?? null,
      };
  }
}

function CollectionItemFields({
  kind,
  collection,
  draft,
  canManage,
  onChange,
}: {
  kind: CollectionKind;
  collection?: string;
  draft: CollectionItem;
  canManage: boolean;
  onChange: (patch: Partial<CollectionItem>) => void;
}) {
  const titleKey = kind === "stat" ? "label" : "name";

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field
        label={kind === "stat" ? "Label" : "Name"}
        required
        className="sm:col-span-2"
      >
        <Input
          value={(draft[titleKey] as string) ?? ""}
          onChange={(e) => onChange({ [titleKey]: e.target.value })}
          disabled={!canManage}
        />
      </Field>
      <Field label="Order">
        <Input
          type="number"
          value={draft.order ?? 0}
          onChange={(e) => onChange({ order: Number(e.target.value) })}
          disabled={!canManage}
        />
      </Field>
      <Field label="Status">
        <Select
          value={draft.status ?? "PUBLISHED"}
          onChange={(e) =>
            onChange({ status: e.target.value as ContentStatus })
          }
          disabled={!canManage}
        >
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
          <option value="ARCHIVED">Archived</option>
        </Select>
      </Field>

      {kind === "client-logo" ? (
        <div className="sm:col-span-2">
          <MediaPickerField
            label="Logo"
            value={
              draft.mediaId ? { id: draft.mediaId, url: draft.url || "" } : null
            }
            onChange={(asset) =>
              onChange({ mediaId: asset?.id ?? null, url: asset?.url ?? null })
            }
          />
        </div>
      ) : null}

      {kind === "stat" ? (
        <>
          <Field label="Value">
            <Input
              value={draft.value ?? ""}
              onChange={(e) => onChange({ value: e.target.value })}
              disabled={!canManage}
            />
          </Field>
          <div className="sm:col-span-2">
            <IconPickerField
              label="Icon"
              hint="Iconify icons always use the orange tile + white glyph on the homepage."
              value={draft.icon || null}
              disabled={!canManage}
              onChange={(icon) =>
                onChange({ icon: icon ?? "", variant: "solid" })
              }
            />
          </div>
        </>
      ) : null}

      {kind === "person" ? (
        <>
          <div className="sm:col-span-2">
            <MediaPickerField
              label="Photo"
              value={
                draft.photoMediaId
                  ? { id: draft.photoMediaId, url: draft.photoUrl || "" }
                  : null
              }
              onChange={(asset) =>
                onChange({
                  photoMediaId: asset?.id ?? null,
                  photoUrl: asset?.url ?? null,
                })
              }
            />
          </div>
          <Field label="Current role">
            <Input
              value={draft.currentRole ?? ""}
              onChange={(e) => onChange({ currentRole: e.target.value })}
              disabled={!canManage}
            />
          </Field>
          <Field label="Qualification">
            <Input
              value={draft.qualification ?? ""}
              onChange={(e) => onChange({ qualification: e.target.value })}
              disabled={!canManage}
            />
          </Field>
          <Field label="Experience">
            <Input
              value={draft.experience ?? ""}
              onChange={(e) => onChange({ experience: e.target.value })}
              disabled={!canManage}
            />
          </Field>
          {collection !== "experts" ? (
            <Field label="LinkedIn URL">
              <Input
                value={draft.linkedInUrl ?? ""}
                onChange={(e) => onChange({ linkedInUrl: e.target.value })}
                disabled={!canManage}
              />
            </Field>
          ) : null}
          <Field label="Card section label" className="sm:col-span-2">
            <Input
              value={draft.workedWithLabel ?? ""}
              onChange={(e) => onChange({ workedWithLabel: e.target.value })}
              disabled={!canManage}
              placeholder='e.g. "Highlights" or "Certifications"'
            />
          </Field>
          <CardHighlightsEditor
            value={draft.highlightsJson}
            onChange={(v) => onChange({ highlightsJson: v })}
            disabled={!canManage}
          />
          <div className="sm:col-span-2">
            <span className="mb-1.5 block text-sm font-semibold text-slate-800">
              About
            </span>
            {canManage ? (
              <RichTextEditor
                value={draft.about ?? ""}
                onChange={(html) => onChange({ about: html })}
              />
            ) : (
              <CmsRichHtml
                html={draft.about || "<p>—</p>"}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-600"
              />
            )}
          </div>
          <StringListEditor
            label="Expertise"
            value={draft.expertiseJson}
            onChange={(v) => onChange({ expertiseJson: v })}
            disabled={!canManage}
            placeholder="e.g. Agile Coaching"
          />
        </>
      ) : null}

      {kind === "testimonial" ? (
        <>
          <Field label="Quote" className="sm:col-span-2">
            <Textarea
              value={draft.quote ?? ""}
              onChange={(e) => onChange({ quote: e.target.value })}
              disabled={!canManage}
            />
          </Field>
          <Field label="Role">
            <Input
              value={draft.role ?? ""}
              onChange={(e) => onChange({ role: e.target.value })}
              disabled={!canManage}
            />
          </Field>
          <Field label="LinkedIn URL">
            <Input
              value={draft.linkedinHref ?? ""}
              onChange={(e) => onChange({ linkedinHref: e.target.value })}
              disabled={!canManage}
            />
          </Field>
          <div className="sm:col-span-2">
            <MediaPickerField
              label="Avatar"
              value={
                draft.avatarMediaId
                  ? { id: draft.avatarMediaId, url: draft.avatarUrl || "" }
                  : null
              }
              onChange={(asset) =>
                onChange({
                  avatarMediaId: asset?.id ?? null,
                  avatarUrl: asset?.url ?? null,
                })
              }
            />
          </div>
        </>
      ) : null}

      {kind === "partner" ? (
        <div className="sm:col-span-2">
          <MediaPickerField
            label="Logo"
            value={
              draft.logoMediaId
                ? { id: draft.logoMediaId, url: draft.logoUrl || "" }
                : null
            }
            onChange={(asset) =>
              onChange({
                logoMediaId: asset?.id ?? null,
                logoUrl: asset?.url ?? null,
              })
            }
          />
        </div>
      ) : null}
    </div>
  );
}
