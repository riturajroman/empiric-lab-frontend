"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import {
  adminCourses,
  adminCategories,
  type AdminCourse,
  type AdminCategory,
  type AdminCourseBatch,
  type AdminCourseFaq,
  type ContentStatus,
} from "@/lib/admin-api";
import { Button, Card, Field, Input, PageHeader, Select, Spinner, Textarea } from "@/components/admin/ui";
import { JsonField } from "@/components/admin/JsonField";
import { SeoPanel } from "@/components/admin/SeoPanel";
import { ContentActions } from "@/components/admin/ContentActions";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";

const EMPTY: Partial<AdminCourse> = { title: "", slug: "", categoryId: "", status: "DRAFT" };

export default function AdminCourseEditorPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const isNew = params.id === "new";

  const [item, setItem] = useState<Partial<AdminCourse>>(EMPTY);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminCategories.list({ page: 1, pageSize: 200 }).then((res) => setCategories(res.items)).catch(() => {});
  }, []);

  useEffect(() => {
    if (isNew) return;
    let cancelled = false;
    adminCourses
      .get(params.id)
      .then((data) => !cancelled && setItem(data))
      .catch((err) => !cancelled && toast.error(errorMessage(err, "Could not load course.")))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id, isNew]);

  async function handleSave() {
    if (!item.title || !item.categoryId) {
      toast.error("Title and category are required.");
      return;
    }
    setSaving(true);
    try {
      if (isNew) {
        const created = await adminCourses.create({ title: item.title, categoryId: item.categoryId, slug: item.slug || undefined, ...item });
        toast.success("Course created.");
        router.replace(`/admin/courses/${created.id}`);
      } else {
        const updated = await adminCourses.update(item.id as string, { ...item, version: item.version as number });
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
        title={isNew ? "New Course" : item.title || "Course"}
        description={isNew ? undefined : `/${categories.find((c) => c.id === item.categoryId)?.slug ?? ""}/${item.slug}`}
        actions={
          !isNew && item.id ? (
            <ContentActions
              item={item as AdminCourse}
              client={adminCourses}
              canManage={canManage}
              onChange={setItem}
              onDeleted={() => router.push("/admin/courses")}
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
              <Field label="Category" required>
                <Select value={item.categoryId ?? ""} onChange={(e) => setItem((p) => ({ ...p, categoryId: e.target.value }))} disabled={!canManage}>
                  <option value="">Select…</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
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
              <Field label="Training duration">
                <Input
                  value={(item.trainingDuration as string) ?? ""}
                  onChange={(e) => setItem((p) => ({ ...p, trainingDuration: e.target.value }))}
                  disabled={!canManage}
                  placeholder="e.g. 40 hours"
                />
              </Field>
              <Field label="Short description" className="sm:col-span-2">
                <Textarea
                  value={(item.shortDescription as string) ?? ""}
                  onChange={(e) => setItem((p) => ({ ...p, shortDescription: e.target.value }))}
                  disabled={!canManage}
                />
              </Field>
              <Field label="Price (₹)">
                <Input
                  type="number"
                  value={(item.price as number) ?? ""}
                  onChange={(e) => setItem((p) => ({ ...p, price: e.target.value === "" ? null : Number(e.target.value) }))}
                  disabled={!canManage}
                />
              </Field>
              <Field label="Original price (₹)" hint="Shown struck-through if higher than price.">
                <Input
                  type="number"
                  value={(item.originalPrice as number) ?? ""}
                  onChange={(e) => setItem((p) => ({ ...p, originalPrice: e.target.value === "" ? null : Number(e.target.value) }))}
                  disabled={!canManage}
                />
              </Field>
              <Field label="Rating" hint="0.0 – 5.0">
                <Input
                  type="number"
                  step="0.1"
                  min="0"
                  max="5"
                  value={(item.rating as number) ?? ""}
                  onChange={(e) => setItem((p) => ({ ...p, rating: e.target.value === "" ? null : Number(e.target.value) }))}
                  disabled={!canManage}
                />
              </Field>
              <div className="sm:col-span-2">
                <MediaPickerField
                  label="Featured image"
                  value={item.featuredMediaId ? { id: item.featuredMediaId as string, url: (item.featuredMediaUrl as string) ?? "" } : null}
                  onChange={(asset) => setItem((p) => ({ ...p, featuredMediaId: asset?.id ?? null, featuredMediaUrl: asset?.url ?? null }))}
                />
              </div>
              <JsonField
                label="Content sections (JSON)"
                hint="Structured content blocks for the course detail page."
                value={item.contentJson}
                onChange={(v) => setItem((p) => ({ ...p, contentJson: v as never }))}
              />
            </div>
          </Card>

          <CourseBatchesCard courseId={item.id as string | undefined} batches={item.batches ?? []} canManage={canManage} onChange={(batches) => setItem((p) => ({ ...p, batches }))} />

          <CourseFaqsCard courseId={item.id as string | undefined} faqs={item.faqs ?? []} canManage={canManage} onChange={(faqs) => setItem((p) => ({ ...p, faqs }))} />

          {canManage ? (
            <Button loading={saving} onClick={handleSave}>
              {isNew ? "Create course" : "Save changes"}
            </Button>
          ) : null}
        </div>

        <div className="space-y-6">
          <SeoPanel entityType="Course" entityId={isNew ? null : (item.id as string) ?? null} />
        </div>
      </div>
    </div>
  );
}

function CourseBatchesCard({
  courseId,
  batches,
  canManage,
  onChange,
}: {
  courseId?: string;
  batches: AdminCourseBatch[];
  canManage: boolean;
  onChange: (batches: AdminCourseBatch[]) => void;
}) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  if (!courseId) {
    return (
      <Card>
        <p className="text-sm text-slate-500">Save the course first to add batches.</p>
      </Card>
    );
  }
  const cid: string = courseId;

  async function addBatch() {
    setBusy(true);
    try {
      const batch = await adminCourses.addBatch(cid, { mode: "Online", seatsTotal: 30, seatsLeft: 30 });
      onChange([...batches, batch]);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function updateBatch(id: string, data: Partial<AdminCourseBatch>) {
    try {
      const updated = await adminCourses.updateBatch(cid, id, data);
      onChange(batches.map((b) => (b.id === id ? updated : b)));
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  async function removeBatch(id: string) {
    try {
      await adminCourses.deleteBatch(cid, id);
      onChange(batches.filter((b) => b.id !== id));
      toast.success("Batch removed.");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-sm font-bold text-slate-900">Batches</h3>
        {canManage ? (
          <Button variant="secondary" loading={busy} onClick={addBatch}>
            <Plus className="size-4" /> Add batch
          </Button>
        ) : null}
      </div>
      <div className="mt-4 space-y-3">
        {batches.length === 0 ? <p className="text-sm text-slate-400">No batches scheduled.</p> : null}
        {batches.map((batch) => (
          <div key={batch.id} className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 p-3 sm:grid-cols-5">
            <Input
              type="date"
              value={batch.startDate ? batch.startDate.slice(0, 10) : ""}
              onChange={(e) => updateBatch(batch.id, { startDate: e.target.value ? new Date(e.target.value).toISOString() : null })}
              disabled={!canManage}
            />
            <Input placeholder="Mode" value={batch.mode ?? ""} onChange={(e) => updateBatch(batch.id, { mode: e.target.value })} disabled={!canManage} />
            <Input
              type="number"
              placeholder="Seats total"
              value={batch.seatsTotal ?? ""}
              onChange={(e) => updateBatch(batch.id, { seatsTotal: e.target.value === "" ? null : Number(e.target.value) })}
              disabled={!canManage}
            />
            <Input
              type="number"
              placeholder="Seats left"
              value={batch.seatsLeft ?? ""}
              onChange={(e) => updateBatch(batch.id, { seatsLeft: e.target.value === "" ? null : Number(e.target.value) })}
              disabled={!canManage}
            />
            {canManage ? (
              <Button variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => removeBatch(batch.id)}>
                <Trash2 className="size-3.5" /> Remove
              </Button>
            ) : null}
          </div>
        ))}
      </div>
    </Card>
  );
}

function CourseFaqsCard({
  courseId,
  faqs,
  canManage,
  onChange,
}: {
  courseId?: string;
  faqs: AdminCourseFaq[];
  canManage: boolean;
  onChange: (faqs: AdminCourseFaq[]) => void;
}) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  if (!courseId) {
    return (
      <Card>
        <p className="text-sm text-slate-500">Save the course first to add FAQs.</p>
      </Card>
    );
  }
  const cid: string = courseId;

  async function addFaq() {
    setBusy(true);
    try {
      const faq = await adminCourses.addFaq(cid, { question: "", answer: "", order: faqs.length });
      onChange([...faqs, faq]);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function updateFaq(id: string, data: Partial<AdminCourseFaq>) {
    try {
      const updated = await adminCourses.updateFaq(cid, id, data);
      onChange(faqs.map((f) => (f.id === id ? updated : f)));
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  async function removeFaq(id: string) {
    try {
      await adminCourses.deleteFaq(cid, id);
      onChange(faqs.filter((f) => f.id !== id));
      toast.success("FAQ removed.");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-sm font-bold text-slate-900">FAQs</h3>
        {canManage ? (
          <Button variant="secondary" loading={busy} onClick={addFaq}>
            <Plus className="size-4" /> Add FAQ
          </Button>
        ) : null}
      </div>
      <div className="mt-4 space-y-3">
        {faqs.length === 0 ? <p className="text-sm text-slate-400">No FAQs yet.</p> : null}
        {faqs.map((faq) => (
          <div key={faq.id} className="space-y-2 rounded-lg border border-slate-200 p-3">
            <Input placeholder="Question" value={faq.question} onChange={(e) => updateFaq(faq.id, { question: e.target.value })} disabled={!canManage} />
            <Textarea placeholder="Answer" value={faq.answer} onChange={(e) => updateFaq(faq.id, { answer: e.target.value })} disabled={!canManage} />
            {canManage ? (
              <Button variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => removeFaq(faq.id)}>
                <Trash2 className="size-3.5" /> Remove
              </Button>
            ) : null}
          </div>
        ))}
      </div>
    </Card>
  );
}
