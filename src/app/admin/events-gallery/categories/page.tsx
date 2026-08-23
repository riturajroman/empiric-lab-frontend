"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Pencil, Trash2, X } from "lucide-react";
import { adminEventsGallery, type AdminEventCategory } from "@/lib/admin-api";
import { Button, Card, Field, Input, PageHeader, Spinner } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { bustCmsCache } from "@/lib/cms-revalidate";

const EMPTY_CAT = { slug: "", label: "" };

export default function AdminEventsCategoriesPage() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";

  const [categories, setCategories] = useState<AdminEventCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_CAT);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    adminEventsGallery
      .listCategories()
      .then((c) => {
        if (cancelled) return;
        setCategories(c);
      })
      .catch((err) => !cancelled && toast.error(errorMessage(err, "Could not load categories.")))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startEdit(cat: AdminEventCategory) {
    setEditingId(cat.id);
    setForm({ slug: cat.slug, label: cat.label });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_CAT);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.label) return;
    setSaving(true);
    try {
      if (editingId) {
        const updated = await adminEventsGallery.updateCategory(editingId, {
          label: form.label,
          slug: form.slug || undefined,
        });
        setCategories((prev) =>
          prev.map((c) => (c.id === editingId ? { ...c, ...updated } : c))
        );
        toast.success("Category updated.");
        cancelEdit();
      } else {
        const created = await adminEventsGallery.createCategory({
          label: form.label,
          slug: form.slug,
        });
        setCategories((prev) => [...prev, { ...created, postCount: 0 }]);
        setForm(EMPTY_CAT);
        toast.success("Category created.");
      }
      bustCmsCache();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this category?")) return;
    setDeletingId(id);
    try {
      await adminEventsGallery.deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      toast.success("Category deleted.");
      bustCmsCache();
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
      <div className="mb-4">
        <Link
          href="/admin/events-gallery"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="size-3.5" /> Back to Events Gallery
        </Link>
      </div>

      <PageHeader
        title="Event Categories"
        description="Organize events by category (e.g. Agile Meetups, Masterclasses, Conferences, Corporate Workshops)."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
        {/* Category List */}
        <Card className="p-5 sm:p-6">
          <h3 className="font-heading text-base font-bold text-slate-900 mb-4">
            Existing Categories ({categories.length})
          </h3>

          {categories.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">No categories created yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {categories.map((cat) => (
                <div key={cat.id} className="flex items-center justify-between py-3.5 gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-slate-900">{cat.label}</p>
                    <p className="text-xs text-slate-400 font-mono">/{cat.slug}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                      {cat.postCount || 0} events
                    </span>
                    {canManage && (
                      <>
                        <button
                          type="button"
                          onClick={() => startEdit(cat)}
                          className="cursor-pointer p-1.5 text-slate-500 hover:text-primary-700 transition"
                          title="Edit"
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === cat.id}
                          onClick={() => handleDelete(cat.id)}
                          className="cursor-pointer p-1.5 text-slate-400 hover:text-rose-600 transition disabled:opacity-50"
                          title="Delete"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Add / Edit Category Form */}
        {canManage && (
          <Card className="p-5 sm:p-6 h-fit">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading text-base font-bold text-slate-900">
                {editingId ? "Edit Category" : "Add Category"}
              </h3>
              {editingId && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="cursor-pointer p-1 text-slate-400 hover:text-slate-600"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <Field label="Category Label" required>
                <Input
                  value={form.label}
                  onChange={(e) => setForm({ ...form, label: e.target.value })}
                  placeholder="e.g. Masterclasses & Bootcamps"
                />
              </Field>

              <Field label="Slug (URL Path)">
                <Input
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="auto-generated-from-label"
                />
              </Field>

              <div className="flex gap-2 pt-2">
                <Button loading={saving} type="submit" className="w-full">
                  {editingId ? "Save Changes" : "Create Category"}
                </Button>
                {editingId && (
                  <Button type="button" variant="secondary" onClick={cancelEdit}>
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          </Card>
        )}
      </div>
    </div>
  );
}
