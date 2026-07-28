"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { adminCategories, type AdminCategory, type ContentStatus } from "@/lib/admin-api";
import { Button, Card, Field, Input, PageHeader, Select, Spinner, Textarea } from "@/components/admin/ui";
import { JsonField } from "@/components/admin/JsonField";
import { SeoPanel } from "@/components/admin/SeoPanel";
import { ContentActions } from "@/components/admin/ContentActions";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";

const EMPTY: Partial<AdminCategory> = { name: "", slug: "", description: "", heroHeading: "", heroSubtext: "", status: "DRAFT" };

export default function AdminCategoryEditorPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const isNew = params.id === "new";

  const [item, setItem] = useState<Partial<AdminCategory>>(EMPTY);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isNew) return;
    let cancelled = false;
    adminCategories
      .get(params.id)
      .then((data) => !cancelled && setItem(data))
      .catch((err) => !cancelled && toast.error(errorMessage(err, "Could not load category.")))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id, isNew]);

  async function handleSave() {
    if (!item.name) {
      toast.error("Name is required.");
      return;
    }
    setSaving(true);
    try {
      if (isNew) {
        const created = await adminCategories.create({ name: item.name, slug: item.slug || undefined, ...item });
        toast.success("Category created.");
        router.replace(`/admin/categories/${created.id}`);
      } else {
        const updated = await adminCategories.update(item.id as string, { ...item, version: item.version as number });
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
        title={isNew ? "New Category" : item.name || "Category"}
        description={isNew ? undefined : `/${item.slug}`}
        actions={
          !isNew && item.id ? (
            <ContentActions
              item={item as AdminCategory}
              client={adminCategories}
              canManage={canManage}
              onChange={setItem}
              onDeleted={() => router.push("/admin/categories")}
            />
          ) : null
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Name" required className="sm:col-span-2">
                <Input value={item.name ?? ""} onChange={(e) => setItem((p) => ({ ...p, name: e.target.value }))} disabled={!canManage} />
              </Field>
              <Field label="Slug" hint="Leave blank to auto-generate from the name.">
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
              <Field label="Description" className="sm:col-span-2">
                <Textarea value={(item.description as string) ?? ""} onChange={(e) => setItem((p) => ({ ...p, description: e.target.value }))} disabled={!canManage} />
              </Field>
            </div>
          </Card>

          <Card>
            <h3 className="font-heading text-sm font-bold text-slate-900">Category hero section</h3>
            <p className="mt-1 text-xs text-slate-500">Shown at the top of the category listing page.</p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Hero heading">
                <Input value={(item.heroHeading as string) ?? ""} onChange={(e) => setItem((p) => ({ ...p, heroHeading: e.target.value }))} disabled={!canManage} />
              </Field>
              <Field label="Hero subtext">
                <Input value={(item.heroSubtext as string) ?? ""} onChange={(e) => setItem((p) => ({ ...p, heroSubtext: e.target.value }))} disabled={!canManage} />
              </Field>
              <JsonField
                label="Hero stats (JSON)"
                hint='e.g. [{"value":"500+","label":"Learners"}]'
                value={item.heroStatsJson}
                onChange={(v) => setItem((p) => ({ ...p, heroStatsJson: v as never }))}
              />
              <JsonField
                label="Hero features (JSON)"
                hint='e.g. [{"title":"...","description":"..."}]'
                value={item.heroFeaturesJson}
                onChange={(v) => setItem((p) => ({ ...p, heroFeaturesJson: v as never }))}
              />
            </div>
          </Card>

          {canManage ? (
            <Button loading={saving} onClick={handleSave}>
              {isNew ? "Create category" : "Save changes"}
            </Button>
          ) : null}
        </div>

        <div className="space-y-6">
          <SeoPanel entityType="CourseCategory" entityId={isNew ? null : (item.id as string) ?? null} />
        </div>
      </div>
    </div>
  );
}
