"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Pencil, Trash2, X } from "lucide-react";
import {
  adminReferenceBooks,
  type AdminReferenceBookCategory,
  type AdminMediaAsset,
} from "@/lib/admin-api";
import { Button, Card, Field, Input, PageHeader, Spinner } from "@/components/admin/ui";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import { IconPickerField } from "@/components/admin/IconPickerField";
import { ToneColorPicker } from "@/components/admin/ToneColorPicker";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { bustCmsCache } from "@/lib/cms-revalidate";
import CmsIcon from "@/components/ui/CmsIcon";

const EMPTY = {
  label: "",
  slug: "",
  iconKey: "lucide:book-open",
  iconMediaId: "",
  iconUrl: "",
  tone: "blue",
  order: "0",
};

export default function ReferenceBookCategoriesPage() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";

  const [categories, setCategories] = useState<AdminReferenceBookCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    adminReferenceBooks
      .listCategories()
      .then((data) => !cancelled && setCategories(data))
      .catch((err) => !cancelled && toast.error(errorMessage(err, "Could not load categories.")))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startEdit(cat: AdminReferenceBookCategory) {
    setEditingId(cat.id);
    setForm({
      label: cat.label,
      slug: cat.slug,
      iconKey: cat.iconKey ?? "lucide:book-open",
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
        const updated = await adminReferenceBooks.updateCategory(editingId, payload);
        setCategories((prev) =>
          prev.map((c) =>
            c.id === editingId ? { ...updated, iconUrl: form.iconUrl || updated.iconUrl } : c,
          ),
        );
        toast.success("Category updated.");
        cancelEdit();
      } else {
        const created = await adminReferenceBooks.createCategory(payload);
        setCategories((prev) => [
          ...prev,
          { ...created, iconUrl: form.iconUrl || created.iconUrl, bookCount: 0 },
        ]);
        setForm(EMPTY);
        toast.success("Category added.");
      }
      bustCmsCache();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const cat = categories.find((c) => c.id === id);
    const count = Number(cat?.bookCount ?? 0) || 0;
    if (count >= 1) {
      toast.error(
        `Cannot delete — ${count} book(s) still use this category. Move those books to another category first.`,
      );
      return;
    }
    if (!confirm("Delete this category? This cannot be undone.")) return;
    setDeletingId(id);
    try {
      await adminReferenceBooks.deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      if (editingId === id) cancelEdit();
      bustCmsCache();
      toast.success("Category deleted.");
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
        title="Reference Book Categories"
        description="Sidebar filters on /resources/reference-books. Categories with 1+ books cannot be deleted."
        actions={
          <Link
            href="/admin/resources/reference-books"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft className="size-4" strokeWidth={2} /> Back to Reference Books
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <Card>
            <h2 className="text-base font-semibold text-slate-900">
              {editingId ? "Edit Category" : "New Category"}
            </h2>
            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <Field label="Label" required>
                <Input
                  value={form.label}
                  onChange={(e) => setForm((prev) => ({ ...prev, label: e.target.value }))}
                  placeholder="e.g. Agile Leadership"
                  disabled={!canManage}
                />
              </Field>
              <Field label="Slug (optional)">
                <Input
                  value={form.slug}
                  onChange={(e) => setForm((prev) => ({ ...prev, slug: e.target.value }))}
                  placeholder="auto-generated if empty"
                  disabled={!canManage}
                />
              </Field>
              <IconPickerField
                label="Preset icon"
                value={form.iconKey}
                onChange={(key) => setForm((prev) => ({ ...prev, iconKey: key || "lucide:book-open" }))}
                disabled={!canManage}
                hint="Used when no custom icon image is uploaded."
              />
              <MediaPickerField
                label="Custom icon image (optional)"
                value={
                  form.iconMediaId
                    ? { id: form.iconMediaId, url: form.iconUrl }
                    : null
                }
                onChange={(asset: AdminMediaAsset | null) =>
                  setForm((prev) => ({
                    ...prev,
                    iconMediaId: asset?.id ?? "",
                    iconUrl: asset?.url ?? "",
                  }))
                }
                disabled={!canManage}
              />
              <ToneColorPicker
                label="Tone / accent color"
                value={form.tone}
                onChange={(tone) => setForm((prev) => ({ ...prev, tone }))}
                disabled={!canManage}
                allowCustom
                hint="Accent color for the category icon."
              />
              <Field label="Order">
                <Input
                  type="number"
                  value={form.order}
                  onChange={(e) => setForm((prev) => ({ ...prev, order: e.target.value }))}
                  disabled={!canManage}
                />
              </Field>

              {canManage ? (
                <div className="flex items-center gap-2 pt-2">
                  <Button type="submit" loading={saving} disabled={!form.label}>
                    {editingId ? "Update" : "Add Category"}
                  </Button>
                  {editingId ? (
                    <Button type="button" variant="secondary" onClick={cancelEdit}>
                      <X className="size-4" /> Cancel
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </form>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card>
            <h2 className="text-base font-semibold text-slate-900">
              Categories ({categories.length})
            </h2>
            {categories.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">No categories found.</p>
            ) : (
              <div className="mt-4 divide-y divide-slate-200">
                {categories.map((cat) => {
                  const count = Number(cat.bookCount ?? 0) || 0;
                  const blocked = count >= 1;
                  return (
                    <div
                      key={cat.id}
                      className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50">
                          {cat.iconUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={cat.iconUrl} alt="" className="size-full object-cover rounded-lg" />
                          ) : (
                            <CmsIcon
                              icon={cat.iconKey || "lucide:book-open"}
                              className="size-5 text-slate-600"
                            />
                          )}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-slate-900">{cat.label}</div>
                          <div className="text-xs text-slate-500">
                            /{cat.slug} · {count} {count === 1 ? "book" : "books"} · {cat.tone}
                          </div>
                        </div>
                      </div>

                      {canManage ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEdit(cat)}
                            className="cursor-pointer rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                            title="Edit"
                          >
                            <Pencil className="size-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(cat.id)}
                            disabled={blocked || deletingId === cat.id}
                            className="cursor-pointer rounded p-1.5 text-red-500 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                            title={blocked ? "Cannot delete category with active books" : "Delete"}
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
