"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Pencil, Trash2, X } from "lucide-react";
import {
  adminFreeTools,
  type AdminFreeToolCategory,
  type AdminMediaAsset,
} from "@/lib/admin-api";
import {
  Button,
  Card,
  Field,
  Input,
  PageHeader,
  Spinner,
} from "@/components/admin/ui";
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
  iconKey: "lucide:wrench",
  iconMediaId: "",
  iconUrl: "",
  tone: "blue",
  order: "0",
};

export default function FreeToolCategoriesPage() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";

  const [categories, setCategories] = useState<AdminFreeToolCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    adminFreeTools
      .listCategories()
      .then((data) => !cancelled && setCategories(data))
      .catch(
        (err) =>
          !cancelled &&
          toast.error(errorMessage(err, "Could not load categories.")),
      )
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startEdit(cat: AdminFreeToolCategory) {
    setEditingId(cat.id);
    setForm({
      label: cat.label,
      slug: cat.slug,
      iconKey: cat.iconKey ?? "lucide:wrench",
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
        const updated = await adminFreeTools.updateCategory(editingId, payload);
        setCategories((prev) =>
          prev.map((c) =>
            c.id === editingId
              ? { ...updated, iconUrl: form.iconUrl || updated.iconUrl }
              : c,
          ),
        );
        toast.success("Category updated.");
        cancelEdit();
      } else {
        const created = await adminFreeTools.createCategory(payload);
        setCategories((prev) => [
          ...prev,
          {
            ...created,
            iconUrl: form.iconUrl || created.iconUrl,
            bookCount: 0,
          },
        ]);
        toast.success("Category created.");
        setForm(EMPTY);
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
      await adminFreeTools.deleteCategory(id);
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
      <div className="flex h-64 items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Free Tools & Techniques Categories"
        description="Filter topics shown on /resources/free-tools-and-techniques."
        actions={
          <Link
            href="/admin/resources/free-tools-and-techniques"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="size-3.5" /> Back to Free Tools & Techniques
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {canManage ? (
          <Card className="p-5 lg:col-span-1">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-heading text-sm font-bold text-slate-900">
                {editingId ? "Edit Category" : "Add Category"}
              </h3>
              {editingId ? (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs text-slate-400 hover:text-slate-600"
                >
                  <X className="size-3.5" /> Cancel
                </button>
              ) : null}
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <Field label="Label" required>
                <Input
                  value={form.label}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, label: e.target.value }))
                  }
                  placeholder="e.g. Agile & Scrum"
                  required
                />
              </Field>

              <Field label="Slug (optional)">
                <Input
                  value={form.slug}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, slug: e.target.value }))
                  }
                  placeholder="e.g. agile-scrum"
                />
              </Field>

              <MediaPickerField
                label="Custom category icon (optional upload)"
                accept="image"
                value={
                  form.iconMediaId
                    ? {
                        id: form.iconMediaId,
                        url: form.iconUrl || "/placeholder.svg",
                      }
                    : null
                }
                onChange={(asset: AdminMediaAsset | null) =>
                  setForm((p) => ({
                    ...p,
                    iconMediaId: asset?.id ?? "",
                    iconUrl: asset?.url ?? "",
                  }))
                }
              />

              {!form.iconMediaId ? (
                <IconPickerField
                  label="Icon (Lucide / Iconify fallback)"
                  value={form.iconKey}
                  onChange={(iconKey) =>
                    setForm((p) => ({
                      ...p,
                      iconKey: iconKey || "lucide:wrench",
                    }))
                  }
                />
              ) : null}

              <ToneColorPicker
                label="Tone / Brand color"
                value={form.tone}
                onChange={(tone) => setForm((p) => ({ ...p, tone }))}
              />

              <Field label="Sort order">
                <Input
                  type="number"
                  value={form.order}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, order: e.target.value }))
                  }
                />
              </Field>

              <div className="pt-2">
                <Button type="submit" loading={saving} className="w-full">
                  {editingId ? "Update Category" : "Add Category"}
                </Button>
              </div>
            </form>
          </Card>
        ) : null}

        <Card
          className={`p-5 ${canManage ? "lg:col-span-2" : "lg:col-span-3"}`}
        >
          <h3 className="mb-4 font-heading text-sm font-bold text-slate-900">
            All Categories ({categories.length})
          </h3>

          {categories.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">
              No categories yet. Create your first category on the left.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {categories.map((cat) => {
                const count = cat.bookCount ?? 0;
                const blocked = count > 0;
                return (
                  <li key={cat.id} className="flex items-center gap-3 py-3">
                    <span
                      className="inline-flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg text-white"
                      style={{
                        backgroundColor:
                          cat.tone && cat.tone.startsWith("#")
                            ? cat.tone
                            : "#1d59ab",
                      }}
                    >
                      {cat.iconUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={cat.iconUrl}
                          alt=""
                          className="size-full object-cover"
                        />
                      ) : (
                        <CmsIcon
                          icon={cat.iconKey || "lucide:wrench"}
                          className="size-4"
                          fallback="user"
                        />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {cat.label}
                      </p>
                      <p className="text-xs text-slate-400">
                        /{cat.slug} · {count} {count === 1 ? "tool" : "tools"} ·{" "}
                        {cat.tone}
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
                              ? `Cannot delete — ${count} tool(s) still use this category`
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
