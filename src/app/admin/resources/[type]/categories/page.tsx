"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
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

export default function AdminReferenceBookCategoriesPage() {
  const params = useParams<{ type: string }>();
  const router = useRouter();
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
    if (params.type !== "reference-books") {
      router.replace(`/admin/resources/${params.type}`);
      return;
    }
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
  }, [params.type]);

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
        `Cannot delete — ${count} ebook(s) still use this category. Move those books to another category first.`,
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

  if (params.type !== "reference-books") return null;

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
        description="Sidebar filters on /resources/reference-books. Categories with 1+ ebooks cannot be deleted."
        actions={
          <Link
            href="/admin/resources/reference-books"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft className="size-4" strokeWidth={2} /> Back to Ebooks
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-heading text-base font-bold text-slate-900">
            {editingId ? "Edit category" : "Add category"}
          </h2>
          <form onSubmit={handleSave} className="space-y-4">
            <Field label="Label" required>
              <Input
                value={form.label}
                onChange={(e) => setForm((p) => ({ ...p, label: e.target.value }))}
                disabled={!canManage}
              />
            </Field>
            <Field label="Slug" hint="Leave blank to auto-generate from label.">
              <Input
                value={form.slug}
                onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                disabled={!canManage}
              />
            </Field>
            <Field label="Order">
              <Input
                type="number"
                value={form.order}
                onChange={(e) => setForm((p) => ({ ...p, order: e.target.value }))}
                disabled={!canManage}
              />
            </Field>
            <IconPickerField
              label="Category icon"
              value={form.iconKey}
              disabled={!canManage}
              onChange={(icon) => setForm((p) => ({ ...p, iconKey: icon || "lucide:book-open" }))}
            />
            <ToneColorPicker
              value={form.tone}
              onChange={(tone) => setForm((p) => ({ ...p, tone }))}
              disabled={!canManage}
            />
            <MediaPickerField
              label="Custom icon image (optional override)"
              value={form.iconMediaId ? { id: form.iconMediaId, url: form.iconUrl } : null}
              onChange={(asset: AdminMediaAsset | null) =>
                setForm((p) => ({
                  ...p,
                  iconMediaId: asset?.id ?? "",
                  iconUrl: asset?.url ?? "",
                }))
              }
            />
            {canManage ? (
              <div className="flex flex-wrap gap-2">
                <Button type="submit" loading={saving}>
                  {editingId ? "Update category" : "Add category"}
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

        <Card>
          <h2 className="mb-4 font-heading text-base font-bold text-slate-900">All categories</h2>
          {categories.length === 0 ? (
            <p className="text-sm text-slate-500">No categories yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {categories.map((cat) => {
                const count = Number(cat.bookCount ?? 0) || 0;
                const blocked = count >= 1;
                return (
                  <li key={cat.id} className="flex items-center gap-3 py-3">
                    <span
                      className="inline-flex size-9 items-center justify-center overflow-hidden rounded-lg text-white"
                      style={{
                        backgroundColor:
                          cat.tone?.startsWith("#") ? cat.tone : undefined,
                      }}
                    >
                      {cat.iconUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={cat.iconUrl} alt="" className="size-full object-cover" />
                      ) : (
                        <span className="flex size-full items-center justify-center bg-slate-100 text-slate-700">
                          <CmsIcon icon={cat.iconKey || "lucide:book-open"} className="size-5" />
                        </span>
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">{cat.label}</p>
                      <p className="text-xs text-slate-400">
                        /{cat.slug} · {count} {count === 1 ? "ebook" : "ebooks"} · {cat.tone}
                      </p>
                    </div>
                    {canManage ? (
                      <div className="flex shrink-0 gap-1">
                        <button
                          type="button"
                          aria-label="Edit"
                          className="cursor-pointer rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-primary-700"
                          onClick={() => startEdit(cat)}
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          type="button"
                          aria-label="Delete"
                          disabled={blocked || deletingId === cat.id}
                          title={
                            blocked
                              ? `Cannot delete — ${count} ebook(s) still use this category`
                              : "Delete category"
                          }
                          className="cursor-pointer rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                          onClick={() => handleDelete(cat.id)}
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
