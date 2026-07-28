"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { adminBlog, type AdminBlogPost, type AdminBlogAuthor, type AdminBlogTopic, type ContentStatus } from "@/lib/admin-api";
import { Button, Card, Field, Input, PageHeader, Select, Spinner } from "@/components/admin/ui";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import { SeoPanel } from "@/components/admin/SeoPanel";
import { ContentActions } from "@/components/admin/ContentActions";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";

const EMPTY: Partial<AdminBlogPost> = { title: "", slug: "", authorId: "", status: "DRAFT", excerpt: "", readTime: "" };

export default function AdminBlogEditorPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const isNew = params.id === "new";

  const [item, setItem] = useState<Partial<AdminBlogPost>>(EMPTY);
  const [content, setContent] = useState("");
  const [authors, setAuthors] = useState<AdminBlogAuthor[]>([]);
  const [topics, setTopics] = useState<AdminBlogTopic[]>([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([adminBlog.listAuthors(), adminBlog.listTopics()])
      .then(([a, t]) => {
        setAuthors(a);
        setTopics(t);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (isNew) return;
    let cancelled = false;
    adminBlog
      .get(params.id)
      .then((data) => {
        if (cancelled) return;
        setItem(data);
        setContent(((data.contentJson as { html?: string } | null)?.html) ?? "");
      })
      .catch((err) => !cancelled && toast.error(errorMessage(err, "Could not load post.")))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id, isNew]);

  async function handleSave() {
    if (!item.title || !item.authorId) {
      toast.error("Title and author are required.");
      return;
    }
    setSaving(true);
    try {
      const payload = { ...item, contentJson: { html: content } };
      if (isNew) {
        const created = await adminBlog.create({ title: item.title, authorId: item.authorId, slug: item.slug || undefined, ...payload });
        toast.success("Post created.");
        router.replace(`/admin/blog/${created.id}`);
      } else {
        const updated = await adminBlog.update(item.id as string, { ...payload, version: item.version as number });
        setItem(updated);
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

  return (
    <div>
      <PageHeader
        title={isNew ? "New Blog Post" : item.title || "Blog Post"}
        description={isNew ? undefined : `/blog/${item.slug}`}
        actions={
          !isNew && item.id ? (
            <ContentActions
              item={item as AdminBlogPost}
              client={adminBlog}
              canManage={canManage}
              onChange={setItem}
              onDeleted={() => router.push("/admin/blog")}
            />
          ) : null
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Title" required className="sm:col-span-2">
                <Input value={item.title ?? ""} onChange={(e) => setItem((p) => ({ ...p, title: e.target.value }))} disabled={!canManage} />
              </Field>
              <Field label="Slug" hint="Leave blank to auto-generate.">
                <Input value={item.slug ?? ""} onChange={(e) => setItem((p) => ({ ...p, slug: e.target.value }))} disabled={!canManage} />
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
              <Field label="Topic">
                <Select value={(item.topicId as string) ?? ""} onChange={(e) => setItem((p) => ({ ...p, topicId: e.target.value || null }))} disabled={!canManage}>
                  <option value="">None</option>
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
              <Field label="Excerpt" className="sm:col-span-2">
                <Input value={(item.excerpt as string) ?? ""} onChange={(e) => setItem((p) => ({ ...p, excerpt: e.target.value }))} disabled={!canManage} />
              </Field>
              <div className="sm:col-span-2">
                <MediaPickerField
                  label="Featured image"
                  value={item.featuredMediaId ? { id: item.featuredMediaId as string, url: "" } : null}
                  onChange={(asset) => setItem((p) => ({ ...p, featuredMediaId: asset?.id ?? null }))}
                />
              </div>
            </div>
          </Card>

          <Card>
            <h3 className="mb-3 font-heading text-sm font-bold text-slate-900">Content</h3>
            <RichTextEditor value={content} onChange={setContent} />
          </Card>

          {canManage ? (
            <Button loading={saving} onClick={handleSave}>
              {isNew ? "Create post" : "Save changes"}
            </Button>
          ) : null}
        </div>

        <div className="space-y-6">
          <SeoPanel entityType="BlogPost" entityId={isNew ? null : (item.id as string) ?? null} />
        </div>
      </div>
    </div>
  );
}
