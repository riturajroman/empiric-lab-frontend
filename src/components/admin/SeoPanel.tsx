"use client";

import { useEffect, useState } from "react";
import { adminSeo, type AdminSeoMeta, type StructuredDataType } from "@/lib/admin-api";
import { Button, Card, Checkbox, Field, Input, Select, Spinner, Textarea } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";

const STRUCTURED_DATA_TYPES: StructuredDataType[] = ["ORGANIZATION", "COURSE", "ARTICLE", "FAQ_PAGE", "BREADCRUMB_LIST", "EVENT", "LOCAL_BUSINESS"];

/**
 * Shared SEO editor embedded in every content editor page (Section 8A).
 * `entityType` must match the backend's SeoMeta.entityType convention
 * (e.g. "Course", "BlogPost", "CourseCategory", "ReferenceBook"...).
 */
export function SeoPanel({ entityType, entityId }: { entityType: string; entityId: string | null }) {
  const toast = useToast();
  const [seo, setSeo] = useState<AdminSeoMeta | null>(null);
  const [loading, setLoading] = useState(!!entityId);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!entityId) return;
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const data = await adminSeo.getForEntity(entityType, entityId as string);
        if (!cancelled) setSeo(data ?? { id: "", title: "", description: "", robotsIndex: true, robotsFollow: true });
      } catch (err) {
        if (!cancelled) toast.error(errorMessage(err, "Could not load SEO settings."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entityType, entityId]);

  async function handleSave() {
    if (!entityId || !seo) return;
    setSaving(true);
    try {
      const updated = await adminSeo.updateForEntity(entityType, entityId, {
        title: seo.title,
        description: seo.description,
        canonicalUrl: seo.canonicalUrl,
        robotsIndex: seo.robotsIndex,
        robotsFollow: seo.robotsFollow,
        ogTitle: seo.ogTitle,
        ogDescription: seo.ogDescription,
        ogType: seo.ogType,
        twitterCard: seo.twitterCard,
        twitterTitle: seo.twitterTitle,
        twitterDescription: seo.twitterDescription,
        structuredDataType: seo.structuredDataType,
      });
      setSeo(updated);
      toast.success("SEO settings saved.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (!entityId) {
    return (
      <Card>
        <p className="text-sm text-slate-500">Save this item first to configure SEO metadata.</p>
      </Card>
    );
  }

  if (loading || !seo) {
    return (
      <Card>
        <div className="flex justify-center py-8">
          <Spinner />
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <h3 className="font-heading text-sm font-bold text-slate-900">SEO &amp; Metadata</h3>
      <p className="mt-1 text-xs text-slate-500">Controls the meta title, description, and social preview for this page.</p>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Meta title" hint="Recommended: under 60 characters." className="sm:col-span-2">
          <Input value={seo.title ?? ""} onChange={(e) => setSeo({ ...seo, title: e.target.value })} maxLength={70} />
        </Field>
        <Field label="Meta description" hint="Recommended: under 160 characters." className="sm:col-span-2">
          <Textarea value={seo.description ?? ""} onChange={(e) => setSeo({ ...seo, description: e.target.value })} maxLength={180} />
        </Field>
        <Field label="Canonical URL">
          <Input value={seo.canonicalUrl ?? ""} onChange={(e) => setSeo({ ...seo, canonicalUrl: e.target.value })} placeholder="https://empiriclab.in/..." />
        </Field>
        <Field label="Structured data type">
          <Select
            value={seo.structuredDataType ?? ""}
            onChange={(e) => setSeo({ ...seo, structuredDataType: (e.target.value || null) as StructuredDataType | null })}
          >
            <option value="">None</option>
            {STRUCTURED_DATA_TYPES.map((t) => (
              <option key={t} value={t}>
                {t.replaceAll("_", " ")}
              </option>
            ))}
          </Select>
        </Field>

        <div className="flex items-center gap-4 sm:col-span-2">
          <Checkbox label="Allow indexing" checked={seo.robotsIndex ?? true} onChange={(e) => setSeo({ ...seo, robotsIndex: e.target.checked })} />
          <Checkbox label="Allow following links" checked={seo.robotsFollow ?? true} onChange={(e) => setSeo({ ...seo, robotsFollow: e.target.checked })} />
        </div>

        <Field label="OG title (social share)">
          <Input value={seo.ogTitle ?? ""} onChange={(e) => setSeo({ ...seo, ogTitle: e.target.value })} />
        </Field>
        <Field label="OG type">
          <Input value={seo.ogType ?? ""} onChange={(e) => setSeo({ ...seo, ogType: e.target.value })} placeholder="website / article" />
        </Field>
        <Field label="OG description (social share)" className="sm:col-span-2">
          <Textarea value={seo.ogDescription ?? ""} onChange={(e) => setSeo({ ...seo, ogDescription: e.target.value })} />
        </Field>
        <Field label="Twitter card">
          <Select value={seo.twitterCard ?? ""} onChange={(e) => setSeo({ ...seo, twitterCard: e.target.value || null })}>
            <option value="">Default</option>
            <option value="summary">summary</option>
            <option value="summary_large_image">summary_large_image</option>
          </Select>
        </Field>
        <Field label="Twitter title">
          <Input value={seo.twitterTitle ?? ""} onChange={(e) => setSeo({ ...seo, twitterTitle: e.target.value })} />
        </Field>
      </div>

      <div className="mt-4">
        <Button variant="secondary" loading={saving} onClick={handleSave}>
          Save SEO settings
        </Button>
      </div>
    </Card>
  );
}
