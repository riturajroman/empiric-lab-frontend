"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Pencil, Trash2, X } from "lucide-react";
import { adminInterviewQuestions, type AdminInterviewQuestionCategory } from "@/lib/admin-api";
import { Button, Card, Field, Input, PageHeader, Spinner } from "@/components/admin/ui";
import { IconPickerField } from "@/components/admin/IconPickerField";
import { ToneColorPicker, REFERENCE_TONE_SWATCHES } from "@/components/admin/ToneColorPicker";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { bustCmsCache } from "@/lib/cms-revalidate";
import CmsIcon from "@/components/ui/CmsIcon";

const EMPTY = {
  label: "",
  slug: "",
  iconKey: "lucide:layers",
  tone: "blue",
  order: "0",
};

/**
 * Interview question categories — the sidebar filters on
 * /resources/interview-questions. Categories with 1+ guide cannot be
 * deleted (move those guides to another category first).
 */
export default function InterviewQuestionCategoriesPage() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";

  const [categories, setCategories] = useState<AdminInterviewQuestionCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    adminInterviewQuestions
      .listCategories()
      .then((data) => !cancelled && setCategories(data))
      .catch((err) => !cancelled && toast.error(errorMessage(err, "Could not load categories.")))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startEdit(cat: AdminInterviewQuestionCategory) {
    setEditingId(cat.id);
    setForm({
      label: cat.label,
      slug: cat.slug,
      iconKey: cat.iconKey ?? "lucide:layers",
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
        tone: form.tone,
        order: Number(form.order) || 0,
      };
      if (editingId) {
        const updated = await adminInterviewQuestions.updateCategory(editingId, payload);
        setCategories((prev) => prev.map((c) => (c.id === editingId ? { ...c, ...updated } : c)));
        toast.success("Category updated.");
        cancelEdit();
      } else {
        const created = await adminInterviewQuestions.createCategory(payload);
        setCategories((prev) => [...prev, { ...created, guideCount: 0 }]);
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
    const count = Number(cat?.guideCount ?? 0) || 0;
    if (count >= 1) {
      toast.error(
        `Cannot delete — ${count} question set(s) still use this category. Move those guides to another category first.`,
      );
      return;
    }
    if (!confirm("Delete this category? This cannot be undone.")) return;
    setDeletingId(id);
    try {
      await adminInterviewQuestions.deleteCategory(id);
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
        title="Interview Question Categories"
        description="Sidebar filters on /resources/interview-questions. Categories with 1+ guide cannot be deleted."
        actions={
          <Link
            href="/admin/resources/interview-questions"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft className="size-4" strokeWidth={2} /> Back to Guides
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
              hint="Shown on the sidebar filter button."
              value={form.iconKey}
              disabled={!canManage}
              onChange={(icon) => setForm((p) => ({ ...p, iconKey: icon || "lucide:layers" }))}
            />
            <ToneColorPicker
              value={form.tone}
              onChange={(tone) => setForm((p) => ({ ...p, tone }))}
              disabled={!canManage}
              swatches={REFERENCE_TONE_SWATCHES}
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
                const count = Number(cat.guideCount ?? 0) || 0;
                const blocked = count >= 1;
                return (
                  <li key={cat.id} className="flex items-center gap-3 py-3">
                    <span className="inline-flex size-9 items-center justify-center overflow-hidden rounded-lg bg-slate-100 text-slate-700">
                      <CmsIcon icon={cat.iconKey || "lucide:layers"} className="size-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">{cat.label}</p>
                      <p className="text-xs text-slate-400">
                        /{cat.slug} · {count} {count === 1 ? "question set" : "question sets"} · {cat.tone}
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
                              ? `Cannot delete — ${count} question set(s) still use this category`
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
