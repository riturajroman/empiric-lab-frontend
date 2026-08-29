"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { adminBlog, type AdminBlogPost, type AdminBlogAuthor, type AdminBlogTopic, type ContentStatus } from "@/lib/admin-api";
import { Button, Card, Field, Input, PageHeader, Select, Spinner } from "@/components/admin/ui";
import { AdminDraftStatus } from "@/components/admin/AdminDraftStatus";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import { SeoPanel } from "@/components/admin/SeoPanel";
import { ContentActions } from "@/components/admin/ContentActions";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { CourseCtaEditor, HeroCtaEditor, MembershipCtaEditor, parseCourseCta, parseHeroCta, parseMembershipCta } from "@/components/admin/BlogCtaEditors";
import { bustCmsCache } from "@/lib/cms-revalidate";
import { contentJsonToHtml } from "@/lib/blog-content";
import { takeAdminDraftValue } from "@/lib/admin-editor-draft";
import { ensureAdminSession } from "@/lib/auth-session";
import { useAdminEditorDraft } from "@/hooks/useAdminEditorDraft";

type BlogDraftState = { item: Partial<AdminBlogPost>; content: string };

const EMPTY: Partial<AdminBlogPost> = { title: "", slug: "", authorId: "", status: "DRAFT", excerpt: "", readTime: "" };

type TabKey = "content" | "ctas" | "seo";

const TABS: { key: TabKey; label: string }[] = [
  { key: "content", label: "Content" },
  { key: "ctas", label: "CTAs" },
  { key: "seo", label: "SEO" },
];

export default function AdminBlogEditorPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const isNew = params.id === "new";
  const draftKey = `blog:${isNew ? "new" : String(params.id)}`;

  const initialNewDraft = useMemo(() => {
    if (!isNew) return null;
    return takeAdminDraftValue<BlogDraftState>(draftKey);
  }, [isNew, draftKey]);

  const [tab, setTab] = useState<TabKey>("content");
  const [item, setItem] = useState<Partial<AdminBlogPost>>(() => {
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
  const [authors, setAuthors] = useState<AdminBlogAuthor[]>([]);
  const [topics, setTopics] = useState<AdminBlogTopic[]>([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [hydrated, setHydrated] = useState(isNew);
  const draftRestoreToastedRef = useRef(false);
  const draftValue = useMemo<BlogDraftState>(() => ({ item, content }), [item, content]);
  const { dirty, draftSavedAt, setBaseline, markSaved, noteRestored, persistNow } = useAdminEditorDraft<BlogDraftState>({
    draftKey,
    value: draftValue,
    hydrated,
    version: typeof item.version === "number" ? item.version : null,
  });

  useEffect(() => {
    Promise.all([adminBlog.listAuthors(), adminBlog.listTopics()])
      .then(([a, t]) => {
        setAuthors(a);
        setTopics(t);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (isNew) {
      if (initialNewDraft) {
        noteRestored({ item: EMPTY, content: "" }, initialNewDraft.updatedAt);
        if (!draftRestoreToastedRef.current) {
          draftRestoreToastedRef.current = true;
          toast.success("Restored your unsaved blog draft.");
        }
      } else {
        setBaseline({ item: EMPTY, content: "" });
      }
      return;
    }
    let cancelled = false;
    adminBlog
      .get(params.id)
      .then((data) => {
        if (cancelled) return;
        const serverState: BlogDraftState = {
          item: data,
          content: contentJsonToHtml(data.contentJson),
        };
        const restored = takeAdminDraftValue<BlogDraftState>(
          draftKey,
          typeof data.version === "number" ? data.version : null,
        );
        if (restored) {
          setItem(restored.value.item);
          setContent(restored.value.content ?? "");
          noteRestored(serverState, restored.updatedAt);
          if (!draftRestoreToastedRef.current) {
            draftRestoreToastedRef.current = true;
            toast.success("Restored your unsaved blog draft — click Save when ready.");
          }
        } else {
          setItem(serverState.item);
          setContent(serverState.content);
          setBaseline(serverState);
        }
        setHydrated(true);
      })
      .catch((err) => !cancelled && toast.error(errorMessage(err, "Could not load post.")))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id, isNew]);

  async function handleSave() {
    if (!item.title || !item.authorId || !item.topicId) {
      toast.error("Title, author, and topic / category are required.");
      return;
    }
    setSaving(true);
    try {
      await ensureAdminSession();
      // Only scalar editable fields — never nested author/topic/seo or computed URLs.
      const payload = {
        title: item.title,
        slug: item.slug || undefined,
        authorId: item.authorId,
        topicId: (item.topicId as string) || null,
        excerpt: (item.excerpt as string) ?? "",
        readTime: (item.readTime as string) ?? "",
        status: item.status ?? "DRAFT",
        featuredMediaId: (item.featuredMediaId as string) || null,
        featuredImageAlt: (item.featuredImageAlt as string) ?? "",
        membershipCtaJson: parseMembershipCta(item.membershipCtaJson),
        courseCtaJson: parseCourseCta(item.courseCtaJson),
        heroCtaJson: parseHeroCta(item.heroCtaJson),
        contentJson: { html: content },
      };
      if (isNew) {
        const created = await adminBlog.create(payload);
        markSaved(draftValue);
        bustCmsCache();
        toast.success("Post created.");
        router.replace(`/admin/blog/${created.id}`);
      } else {
        const updated = await adminBlog.update(item.id as string, { ...payload, version: item.version as number });
        const nextItem = {
          ...item,
          ...updated,
          featuredImageUrl: (updated as { featuredImageUrl?: string }).featuredImageUrl ?? item.featuredImageUrl,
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
        {isNew ? "Create post" : "Save changes"}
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

  const publicPath = item.slug ? `/blog/${item.slug}` : undefined;

  return (
    <div>
      <PageHeader
        title={isNew ? (item.title || "New Blog Post") : (item.title || "Blog Post")}
        description={publicPath}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin/blog"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              ← Back to Blog
            </Link>
            {!isNew && item.id ? (
              <ContentActions
                item={item as AdminBlogPost}
                client={adminBlog}
                canManage={canManage}
                onChange={setItem}
                onDeleted={() => router.push("/admin/blog")}
              />
            ) : null}
          </div>
        }
      />

      {!isNew ? (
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
      ) : null}

      {tab === "content" || isNew ? (
        <div className="w-full space-y-6">
          <Card>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Title" required className="sm:col-span-2">
                <Input
                  value={item.title ?? ""}
                  onChange={(e) => {
                    const title = e.target.value;
                    setItem((p) => ({
                      ...p,
                      title,
                      ...(isNew || !p.slug ? { slug: toSlug(title) } : {}),
                    }));
                  }}
                  disabled={!canManage}
                />
              </Field>
              <Field label="Slug" hint="Leave blank to auto-generate.">
                <Input
                  value={item.slug ?? ""}
                  onChange={(e) => setItem((p) => ({ ...p, slug: toSlug(e.target.value) }))}
                  disabled={!canManage}
                />
              </Field>
              <Field label="Status">
                <Select
                  value={item.status ?? "DRAFT"}
                  onChange={(e) => setItem((p) => ({ ...p, status: e.target.value as ContentStatus }))}
                  disabled={!canManage}
                >
                  <option value="DRAFT">Draft</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="ARCHIVED">Archived</option>
                </Select>
              </Field>
              <Field
                label="Author"
                required
                hint={
                  <Link href="/admin/blog/authors" className="text-primary-700 hover:underline">
                    Manage authors
                  </Link>
                }
              >
                <Select value={item.authorId ?? ""} onChange={(e) => setItem((p) => ({ ...p, authorId: e.target.value }))} disabled={!canManage}>
                  <option value="">Select…</option>
                  {authors.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Topic / Category" required>
                <Select
                  value={(item.topicId as string) ?? ""}
                  onChange={(e) => setItem((p) => ({ ...p, topicId: e.target.value }))}
                  disabled={!canManage}
                  required
                >
                  <option value="">Select…</option>
                  {topics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Read time" hint="e.g. 5 min read">
                <Input value={(item.readTime as string) ?? ""} onChange={(e) => setItem((p) => ({ ...p, readTime: e.target.value }))} disabled={!canManage} />
              </Field>
              <Field label="Excerpt" className="sm:col-span-2" hint="Shown on the blog listing card and inner hero.">
                <Input value={(item.excerpt as string) ?? ""} onChange={(e) => setItem((p) => ({ ...p, excerpt: e.target.value }))} disabled={!canManage} />
              </Field>
              <div className="sm:col-span-2">
                <MediaPickerField
                  label="Featured image"
                  folder="blogs"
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
                    setItem((p) => ({
                      ...p,
                      featuredMediaId: asset?.id ?? null,
                      featuredImageUrl: asset?.url ?? "",
                      featuredImageAlt: asset?.altText ?? "",
                    }))
                  }
                />
              </div>
              <Field label="Featured image alt text" className="sm:col-span-2" hint="Required for accessibility — also set in the media picker.">
                <Input
                  value={(item.featuredImageAlt as string) ?? ""}
                  onChange={(e) => setItem((p) => ({ ...p, featuredImageAlt: e.target.value }))}
                  disabled={!canManage}
                  placeholder="Describe the featured image"
                />
              </Field>
            </div>
          </Card>

          <Card>
            <h3 className="mb-1 font-heading text-sm font-bold text-slate-900">Article body</h3>
            <p className="mb-3 text-xs text-slate-500">
              Use H2 / H3 for section titles — the toolbar lights up to show the active style. Insert a table or paste one from Docs/Excel. Click Link again to Unlink. Images ask for alt text.
            </p>
            <RichTextEditor value={content} onChange={setContent} mediaFolder="blogs" />
          </Card>

          {saveButton}
        </div>
      ) : null}

      {tab === "ctas" && !isNew ? (
        <div className="w-full space-y-6">
          <Card>
            <h3 className="font-heading text-sm font-bold text-slate-900">Hero buttons</h3>
            <p className="mt-1 text-xs text-slate-500">Primary explore + secondary contact buttons on the inner blog hero.</p>
            <div className="mt-4">
              <HeroCtaEditor
                value={item.heroCtaJson}
                disabled={!canManage}
                onChange={(next) => setItem((p) => ({ ...p, heroCtaJson: next }))}
              />
            </div>
          </Card>
          <Card>
            <h3 className="font-heading text-sm font-bold text-slate-900">Membership CTA</h3>
            <p className="mt-1 text-xs text-slate-500">Stadium banner below this article — unique per post.</p>
            <div className="mt-4">
              <MembershipCtaEditor
                value={item.membershipCtaJson}
                disabled={!canManage}
                onChange={(next) => setItem((p) => ({ ...p, membershipCtaJson: next }))}
              />
            </div>
          </Card>
          <Card>
            <h3 className="font-heading text-sm font-bold text-slate-900">Sidebar course CTA</h3>
            <p className="mt-1 text-xs text-slate-500">“Recommended next step” card in the right sidebar — unique per post.</p>
            <div className="mt-4">
              <CourseCtaEditor
                value={item.courseCtaJson}
                disabled={!canManage}
                onChange={(next) => setItem((p) => ({ ...p, courseCtaJson: next }))}
              />
            </div>
          </Card>
          {saveButton}
        </div>
      ) : null}

      {tab === "seo" && !isNew ? (
        <div className="w-full space-y-4">
          <SeoPanel
            entityType="BlogPost"
            entityId={(item.id as string) ?? null}
            pageHint="These settings power the public inner blog page at `/blog/[slug]`."
          />
        </div>
      ) : null}
    </div>
  );
}
