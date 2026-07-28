"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { adminBlog, type AdminBlogAuthor, type AdminBlogTopic } from "@/lib/admin-api";
import { Button, Card, Field, Input, PageHeader, Spinner } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";

export default function AdminBlogAuthorsPage() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const [authors, setAuthors] = useState<AdminBlogAuthor[]>([]);
  const [topics, setTopics] = useState<AdminBlogTopic[]>([]);
  const [loading, setLoading] = useState(true);
  const [authorForm, setAuthorForm] = useState({ name: "", role: "", bio: "" });
  const [topicForm, setTopicForm] = useState({ slug: "", label: "" });
  const [savingAuthor, setSavingAuthor] = useState(false);
  const [savingTopic, setSavingTopic] = useState(false);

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

  async function handleAddAuthor(e: React.FormEvent) {
    e.preventDefault();
    if (!authorForm.name) return;
    setSavingAuthor(true);
    try {
      const author = await adminBlog.createAuthor(authorForm);
      setAuthors((prev) => [...prev, author]);
      setAuthorForm({ name: "", role: "", bio: "" });
      toast.success("Author added.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSavingAuthor(false);
    }
  }

  async function handleAddTopic(e: React.FormEvent) {
    e.preventDefault();
    if (!topicForm.slug || !topicForm.label) return;
    setSavingTopic(true);
    try {
      const topic = await adminBlog.createTopic(topicForm);
      setTopics((prev) => [...prev, topic]);
      setTopicForm({ slug: "", label: "" });
      toast.success("Topic added.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSavingTopic(false);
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
      <PageHeader title="Authors & Topics" description="Shared across blog posts. Neither can be edited or deleted once created — add a new one instead." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="font-heading text-sm font-bold text-slate-900">Authors</h3>
          <ul className="mt-3 divide-y divide-slate-100">
            {authors.map((a) => (
              <li key={a.id} className="py-2 text-sm">
                <p className="font-semibold text-slate-800">{a.name}</p>
                {a.role ? <p className="text-xs text-slate-500">{a.role}</p> : null}
              </li>
            ))}
            {authors.length === 0 ? <p className="py-2 text-sm text-slate-400">No authors yet.</p> : null}
          </ul>
          {canManage ? (
            <form className="mt-4 space-y-3 border-t border-slate-100 pt-4" onSubmit={handleAddAuthor}>
              <Field label="Name" required>
                <Input value={authorForm.name} onChange={(e) => setAuthorForm((p) => ({ ...p, name: e.target.value }))} required />
              </Field>
              <Field label="Role" hint="e.g. Senior Instructor">
                <Input value={authorForm.role} onChange={(e) => setAuthorForm((p) => ({ ...p, role: e.target.value }))} />
              </Field>
              <Field label="Bio">
                <Input value={authorForm.bio} onChange={(e) => setAuthorForm((p) => ({ ...p, bio: e.target.value }))} />
              </Field>
              <Button type="submit" loading={savingAuthor}>
                <Plus className="size-4" /> Add author
              </Button>
            </form>
          ) : null}
        </Card>

        <Card>
          <h3 className="font-heading text-sm font-bold text-slate-900">Topics</h3>
          <ul className="mt-3 divide-y divide-slate-100">
            {topics.map((t) => (
              <li key={t.id} className="py-2 text-sm">
                <p className="font-semibold text-slate-800">{t.label}</p>
                <p className="text-xs text-slate-500">/{t.slug}</p>
              </li>
            ))}
            {topics.length === 0 ? <p className="py-2 text-sm text-slate-400">No topics yet.</p> : null}
          </ul>
          {canManage ? (
            <form className="mt-4 space-y-3 border-t border-slate-100 pt-4" onSubmit={handleAddTopic}>
              <Field label="Label" required>
                <Input value={topicForm.label} onChange={(e) => setTopicForm((p) => ({ ...p, label: e.target.value }))} required />
              </Field>
              <Field label="Slug" required>
                <Input value={topicForm.slug} onChange={(e) => setTopicForm((p) => ({ ...p, slug: e.target.value }))} required />
              </Field>
              <Button type="submit" loading={savingTopic}>
                <Plus className="size-4" /> Add topic
              </Button>
            </form>
          ) : null}
        </Card>
      </div>
    </div>
  );
}
