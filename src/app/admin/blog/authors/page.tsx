"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Pencil, Plus, Trash2, X } from "lucide-react";
import { adminBlog, type AdminBlogAuthor, type AdminBlogTopic, type AdminMediaAsset } from "@/lib/admin-api";
import { Button, Card, Field, Input, PageHeader, Spinner } from "@/components/admin/ui";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { bustCmsCache } from "@/lib/cms-revalidate";

const EMPTY_AUTHOR = { name: "", role: "", bio: "", avatarMediaId: "", avatarUrl: "" };
const EMPTY_TOPIC = { slug: "", label: "" };

export default function AdminBlogAuthorsPage() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const [authors, setAuthors] = useState<AdminBlogAuthor[]>([]);
  const [topics, setTopics] = useState<AdminBlogTopic[]>([]);
  const [loading, setLoading] = useState(true);
  const [authorForm, setAuthorForm] = useState(EMPTY_AUTHOR);
  const [topicForm, setTopicForm] = useState(EMPTY_TOPIC);
  const [editingAuthorId, setEditingAuthorId] = useState<string | null>(null);
  const [editingTopicId, setEditingTopicId] = useState<string | null>(null);
  const [savingAuthor, setSavingAuthor] = useState(false);
  const [savingTopic, setSavingTopic] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([adminBlog.listAuthors(), adminBlog.listTopics()])
      .then(([a, t]) => {
        if (cancelled) return;
        setAuthors(a);
        setTopics(t);
      })
      .catch((err) => !cancelled && toast.error(errorMessage(err, "Could not load authors/topics.")))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startEditAuthor(a: AdminBlogAuthor) {
    setEditingAuthorId(a.id);
    setAuthorForm({
      name: a.name,
      role: a.role ?? "",
      bio: a.bio ?? "",
      avatarMediaId: a.avatarMediaId ?? "",
      avatarUrl: a.avatarUrl ?? "",
    });
  }

  function cancelEditAuthor() {
    setEditingAuthorId(null);
    setAuthorForm(EMPTY_AUTHOR);
  }

  function startEditTopic(t: AdminBlogTopic) {
    setEditingTopicId(t.id);
    setTopicForm({ slug: t.slug, label: t.label });
  }

  function cancelEditTopic() {
    setEditingTopicId(null);
    setTopicForm(EMPTY_TOPIC);
  }

  async function handleSaveAuthor(e: React.FormEvent) {
    e.preventDefault();
    if (!authorForm.name) return;
    setSavingAuthor(true);
    try {
      const payload = {
        name: authorForm.name,
        role: authorForm.role || null,
        bio: authorForm.bio || null,
        avatarMediaId: authorForm.avatarMediaId || null,
      };
      if (editingAuthorId) {
        const updated = await adminBlog.updateAuthor(editingAuthorId, payload);
        setAuthors((prev) =>
          prev.map((a) =>
            a.id === editingAuthorId
              ? { ...updated, avatarUrl: authorForm.avatarUrl || updated.avatarUrl }
              : a,
          ),
        );
        toast.success("Author updated.");
        cancelEditAuthor();
      } else {
        const author = await adminBlog.createAuthor(payload);
        setAuthors((prev) => [...prev, { ...author, avatarUrl: authorForm.avatarUrl || author.avatarUrl, postCount: 0 }]);
        setAuthorForm(EMPTY_AUTHOR);
        toast.success("Author added.");
      }
      bustCmsCache();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSavingAuthor(false);
    }
  }

  async function handleDeleteAuthor(id: string) {
    const author = authors.find((a) => a.id === id);
    const count = Number(author?.postCount ?? 0) || 0;
    if (count >= 1) {
      toast.error(
        `Cannot delete — ${count} blog post(s) still use this author. Reassign those posts to another author first.`,
      );
      return;
    }
    if (!confirm("Delete this author? This cannot be undone.")) return;
    setDeletingId(id);
    try {
      await adminBlog.deleteAuthor(id);
      setAuthors((prev) => prev.filter((a) => a.id !== id));
      if (editingAuthorId === id) cancelEditAuthor();
      bustCmsCache();
      toast.success("Author deleted.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setDeletingId(null);
    }
  }

  async function handleSaveTopic(e: React.FormEvent) {
    e.preventDefault();
    if (!topicForm.slug || !topicForm.label) return;
    setSavingTopic(true);
    try {
      if (editingTopicId) {
        const updated = await adminBlog.updateTopic(editingTopicId, topicForm);
        setTopics((prev) => prev.map((t) => (t.id === editingTopicId ? updated : t)));
        toast.success("Topic updated.");
        cancelEditTopic();
      } else {
        const topic = await adminBlog.createTopic(topicForm);
        setTopics((prev) => [...prev, { ...topic, postCount: 0 }]);
        setTopicForm(EMPTY_TOPIC);
        toast.success("Topic added.");
      }
      bustCmsCache();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSavingTopic(false);
    }
  }

  async function handleDeleteTopic(id: string) {
    const topic = topics.find((t) => t.id === id);
    const count = Number(topic?.postCount ?? 0) || 0;
    if (count >= 1) {
      toast.error(
        `Cannot delete — ${count} blog post(s) still use this topic. Move those posts to another topic first.`,
      );
      return;
    }
    if (!confirm("Delete this topic? This cannot be undone.")) return;
    setDeletingId(id);
    try {
      await adminBlog.deleteTopic(id);
      setTopics((prev) => prev.filter((t) => t.id !== id));
      if (editingTopicId === id) cancelEditTopic();
      bustCmsCache();
      toast.success("Topic deleted.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setDeletingId(null);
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
        title="Authors & Topics"
        description="Shared across blog posts. Delete is blocked while any posts are assigned — reassign first."
        actions={
          <Link
            href="/admin/blog"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft className="size-4" strokeWidth={2} /> Back to Blog
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="font-heading text-sm font-bold text-slate-900">Authors</h3>
          <ul className="mt-3 divide-y divide-slate-100">
            {authors.map((a) => {
              const count = Number(a.postCount ?? 0) || 0;
              return (
              <li key={a.id} className="flex items-center gap-3 py-2 text-sm">
                {a.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.avatarUrl} alt={a.name} className="size-9 shrink-0 rounded-full object-cover" />
                ) : (
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-400">
                    {a.name.slice(0, 1).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-800">{a.name}</p>
                  <p className="text-xs text-slate-500">
                    {a.role ? `${a.role} · ` : ""}
                    {count} {count === 1 ? "blog" : "blogs"}
                  </p>
                </div>
                {canManage ? (
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => startEditAuthor(a)}
                      className="cursor-pointer rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-primary-700"
                      aria-label={`Edit ${a.name}`}
                    >
                      <Pencil className="size-3.5" strokeWidth={2} />
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === a.id}
                      title={
                        count >= 1
                          ? `Cannot delete — ${count} blog(s) assigned. Reassign to another author first.`
                          : `Delete ${a.name}`
                      }
                      onClick={() => handleDeleteAuthor(a.id)}
                      className={`cursor-pointer rounded-md p-1.5 disabled:opacity-50 ${
                        count >= 1
                          ? "text-slate-300 hover:bg-slate-50"
                          : "text-slate-500 hover:bg-red-50 hover:text-red-600"
                      }`}
                      aria-label={`Delete ${a.name}`}
                    >
                      <Trash2 className="size-3.5" strokeWidth={2} />
                    </button>
                  </div>
                ) : null}
              </li>
              );
            })}
            {authors.length === 0 ? <p className="py-2 text-sm text-slate-400">No authors yet.</p> : null}
          </ul>
          {canManage ? (
            <form className="mt-4 space-y-3 border-t border-slate-100 pt-4" onSubmit={handleSaveAuthor}>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                  {editingAuthorId ? "Edit author" : "Add author"}
                </p>
                {editingAuthorId ? (
                  <button
                    type="button"
                    onClick={cancelEditAuthor}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
                  >
                    <X className="size-3.5" /> Cancel
                  </button>
                ) : null}
              </div>
              <Field label="Name" required>
                <Input value={authorForm.name} onChange={(e) => setAuthorForm((p) => ({ ...p, name: e.target.value }))} required />
              </Field>
              <Field label="Role" hint="e.g. Senior Instructor">
                <Input value={authorForm.role} onChange={(e) => setAuthorForm((p) => ({ ...p, role: e.target.value }))} />
              </Field>
              <Field label="Bio">
                <Input value={authorForm.bio} onChange={(e) => setAuthorForm((p) => ({ ...p, bio: e.target.value }))} />
              </Field>
              <MediaPickerField
                label="Avatar"
                folder="blogs"
                value={authorForm.avatarMediaId ? { id: authorForm.avatarMediaId, url: authorForm.avatarUrl } : null}
                onChange={(asset: AdminMediaAsset | null) =>
                  setAuthorForm((p) => ({ ...p, avatarMediaId: asset?.id ?? "", avatarUrl: asset?.url ?? "" }))
                }
              />
              <Button type="submit" loading={savingAuthor}>
                {editingAuthorId ? (
                  "Save author"
                ) : (
                  <>
                    <Plus className="size-4" /> Add author
                  </>
                )}
              </Button>
            </form>
          ) : null}
        </Card>

        <Card>
          <h3 className="font-heading text-sm font-bold text-slate-900">Topics</h3>
          <ul className="mt-3 divide-y divide-slate-100">
            {topics.map((t) => {
              const count = Number(t.postCount ?? 0) || 0;
              return (
              <li key={t.id} className="flex items-center gap-3 py-2 text-sm">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-800">{t.label}</p>
                  <p className="text-xs text-slate-500">
                    /{t.slug} · {count} {count === 1 ? "blog" : "blogs"}
                  </p>
                </div>
                {canManage ? (
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => startEditTopic(t)}
                      className="cursor-pointer rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-primary-700"
                      aria-label={`Edit ${t.label}`}
                    >
                      <Pencil className="size-3.5" strokeWidth={2} />
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === t.id}
                      title={
                        count >= 1
                          ? `Cannot delete — ${count} blog(s) assigned. Move them to another topic first.`
                          : `Delete ${t.label}`
                      }
                      onClick={() => handleDeleteTopic(t.id)}
                      className={`cursor-pointer rounded-md p-1.5 disabled:opacity-50 ${
                        count >= 1
                          ? "text-slate-300 hover:bg-slate-50"
                          : "text-slate-500 hover:bg-red-50 hover:text-red-600"
                      }`}
                      aria-label={`Delete ${t.label}`}
                    >
                      <Trash2 className="size-3.5" strokeWidth={2} />
                    </button>
                  </div>
                ) : null}
              </li>
              );
            })}
            {topics.length === 0 ? <p className="py-2 text-sm text-slate-400">No topics yet.</p> : null}
          </ul>
          {canManage ? (
            <form className="mt-4 space-y-3 border-t border-slate-100 pt-4" onSubmit={handleSaveTopic}>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                  {editingTopicId ? "Edit topic" : "Add topic"}
                </p>
                {editingTopicId ? (
                  <button
                    type="button"
                    onClick={cancelEditTopic}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
                  >
                    <X className="size-3.5" /> Cancel
                  </button>
                ) : null}
              </div>
              <Field label="Label" required>
                <Input value={topicForm.label} onChange={(e) => setTopicForm((p) => ({ ...p, label: e.target.value }))} required />
              </Field>
              <Field label="Slug" required>
                <Input value={topicForm.slug} onChange={(e) => setTopicForm((p) => ({ ...p, slug: e.target.value }))} required />
              </Field>
              <Button type="submit" loading={savingTopic}>
                {editingTopicId ? (
                  "Save topic"
                ) : (
                  <>
                    <Plus className="size-4" /> Add topic
                  </>
                )}
              </Button>
            </form>
          ) : null}
        </Card>
      </div>
    </div>
  );
}
