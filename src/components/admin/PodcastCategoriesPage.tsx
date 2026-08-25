"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Pencil, Trash2, X } from "lucide-react";
import {
  adminPodcasts,
  type AdminPodcastCategory,
} from "@/lib/admin-api";
import { Button, Card, Field, Input, PageHeader, Spinner } from "@/components/admin/ui";
import { IconPickerField } from "@/components/admin/IconPickerField";
import { ToneColorPicker } from "@/components/admin/ToneColorPicker";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { bustCmsCache } from "@/lib/cms-revalidate";
import CmsIcon from "@/components/ui/CmsIcon";

const EMPTY = {
  label: "",
  slug: "",
  iconKey: "lucide:mic",
  iconMediaId: "",
  iconUrl: "",
  tone: "blue",
  order: "0",
};

export default function PodcastCategoriesPage() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";

  const [categories, setCategories] = useState<AdminPodcastCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    adminPodcasts
      .listCategories()
      .then((data) => !cancelled && setCategories(data))
      .catch((err) => !cancelled && toast.error(errorMessage(err, "Could not load categories.")))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startEdit(cat: AdminPodcastCategory) {
    setEditingId(cat.id);
    setForm({
      label: cat.label,
      slug: cat.slug,
      iconKey: cat.iconKey ?? "lucide:mic",
      iconMediaId: cat.iconMediaId ?? "",
      iconUrl: cat.iconUrl ?? "",
      tone: cat.tone || "blue",
      order: String(cat.order ?? 0),
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.label) return;
    setSaving(true);
    try {
      const payload = {
        label: form.label,
        slug: form.slug || undefined,
        iconKey: form.iconKey || null,
        iconMediaId: form.iconMediaId || null,
        tone: form.tone,
        order: Number(form.order) || 0,
      };
      if (editingId) {
        const updated = await adminPodcasts.updateCategory(editingId, payload);
        setCategories((prev) =>
          prev.map((c) =>
            c.id === editingId ? { ...updated, iconUrl: form.iconUrl || updated.iconUrl } : c,
          ),
        );
        toast.success("Category updated.");
        cancelEdit();
      } else {
        const created = await adminPodcasts.createCategory(payload);
        setCategories((prev) => [
          ...prev,
          { ...created, iconUrl: form.iconUrl || created.iconUrl, podcastCount: 0 },
        ]);
        toast.success("Category created.");
        cancelEdit();
      }
      bustCmsCache();
    } catch (err) {
      toast.error(errorMessage(err, "Failed to save category."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this category? Any podcasts assigned to it may need to be updated.")) return;
    setDeletingId(id);
    try {
      await adminPodcasts.deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      toast.success("Category deleted.");
      bustCmsCache();
      if (editingId === id) cancelEdit();
    } catch (err) {
      toast.error(errorMessage(err, "Failed to delete category."));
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
        title="Podcast Categories"
        description="Filter topics for the podcasts explorer (e.g. Technology & Architecture, Agile & Scrum)."
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/admin/resources/podcasts"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <ArrowLeft className="size-4" strokeWidth={2} /> Back to Podcasts
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Category List */}
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
              <h3 className="font-heading text-sm font-bold text-slate-900">
                All Categories ({categories.length})
              </h3>
            </div>

            {categories.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No categories yet. Create one using the form on the right.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className={`flex items-center justify-between py-3.5 transition ${
                      editingId === cat.id ? "bg-primary-50/50 -mx-4 px-4 rounded-lg" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                        <CmsIcon
                          icon={cat.iconUrl || cat.iconKey || "lucide:mic"}
                          className="size-4.5"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {cat.label}
                        </p>
                        <p className="text-xs text-slate-400">
                          /{cat.slug} · Tone: {cat.tone || "blue"} · Order: {cat.order}
                          {typeof cat.podcastCount === "number" ? ` · ${cat.podcastCount} podcasts` : ""}
                        </p>
                      </div>
                    </div>

                    {canManage && (
                      <div className="flex items-center gap-1 shrink-0 ml-3">
                        <button
                          type="button"
                          onClick={() => startEdit(cat)}
                          className="flex size-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                          title="Edit"
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(cat.id)}
                          disabled={deletingId === cat.id}
                          className="flex size-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer disabled:opacity-50"
                          title="Delete"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Create / Edit Form */}
        <div>
          <Card>
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
              <h3 className="font-heading text-sm font-bold text-slate-900">
                {editingId ? "Edit Category" : "New Category"}
              </h3>
              {editingId && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="flex size-6 items-center justify-center rounded text-slate-400 hover:text-slate-600 cursor-pointer"
                  title="Cancel edit"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <Field label="Category Name" required>
                <Input
                  value={form.label}
                  onChange={(e) => setForm((p) => ({ ...p, label: e.target.value }))}
                  placeholder="e.g. Technology & Architecture"
                  disabled={!canManage}
                />
              </Field>

              <Field label="Slug" hint="Leave blank to auto-generate from name">
                <Input
                  value={form.slug}
                  onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                  placeholder="e.g. technology-architecture"
                  disabled={!canManage}
                />
              </Field>

              <IconPickerField
                label="Icon"
                value={form.iconKey}
                onChange={(key) => setForm((p) => ({ ...p, iconKey: key || "lucide:mic" }))}
              />

              <ToneColorPicker
                label="Tone / Color"
                value={form.tone}
                onChange={(tone) => setForm((p) => ({ ...p, tone }))}
              />

              <Field label="Display Order" hint="Lower numbers appear first">
                <Input
                  type="number"
                  value={form.order}
                  onChange={(e) => setForm((p) => ({ ...p, order: e.target.value }))}
                  disabled={!canManage}
                />
              </Field>

              {canManage && (
                <div className="flex justify-end gap-2 pt-2">
                  {editingId && (
                    <Button type="button" variant="secondary" onClick={cancelEdit}>
                      Cancel
                    </Button>
                  )}
                  <Button type="submit" disabled={saving || !form.label}>
                    {saving ? "Saving…" : editingId ? "Update Category" : "Add Category"}
                  </Button>
                </div>
              )}
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
