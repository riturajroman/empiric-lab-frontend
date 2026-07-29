"use client";

import { useEffect, useState } from "react";
import { adminSeo, type AdminSeoMeta, type StructuredDataType } from "@/lib/admin-api";
import { Button, Card, Checkbox, Field, Input, Select, Spinner, Textarea } from "@/components/admin/ui";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import { JsonField } from "@/components/admin/JsonField";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { bustCmsCache } from "@/lib/cms-revalidate";
import { keywordsToText, parseSeoKeywords } from "@/lib/seo";

const STRUCTURED_DATA_TYPES: StructuredDataType[] = [
  "ORGANIZATION",
  "COURSE",
  "ARTICLE",
  "FAQ_PAGE",
  "BREADCRUMB_LIST",
  "EVENT",
  "LOCAL_BUSINESS",
];

type SeoForm = AdminSeoMeta & {
  ogImageUrl?: string | null;
  twitterImageUrl?: string | null;
};

function emptySeo(): SeoForm {
  return {
    id: "",
    title: "",
    description: "",
    keywordsJson: [],
    canonicalUrl: "",
    robotsIndex: true,
    robotsFollow: true,
    ogTitle: "",
    ogDescription: "",
    ogImageId: null,
    ogImageUrl: null,
    ogType: "website",
    twitterCard: "summary_large_image",
    twitterTitle: "",
    twitterDescription: "",
    twitterImageId: null,
    twitterImageUrl: null,
    structuredDataType: null,
    structuredDataJson: null,
  };
}

/**
 * Shared SEO editor for Home / Category / Course (and other content modules).
 * Saves to `SeoMeta` via `/admin/seo/:entityType/:entityId`.
 */
export function SeoPanel({
  entityType,
  entityId,
  pageHint,
}: {
  entityType: string;
  entityId: string | null;
  /** Shown under the heading — e.g. "Applies to the public `/` homepage." */
  pageHint?: string;
}) {
  const toast = useToast();
  const [seo, setSeo] = useState<SeoForm | null>(null);
  const [keywordsText, setKeywordsText] = useState("");
  const [loading, setLoading] = useState(!!entityId);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!entityId) return;
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const data = await adminSeo.getForEntity(entityType, entityId as string);
        if (cancelled) return;
        const next = data ? ({ ...emptySeo(), ...data } as SeoForm) : emptySeo();
        setSeo(next);
        setKeywordsText(keywordsToText(next.keywordsJson));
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
        title: seo.title || null,
        description: seo.description || null,
        keywordsJson: parseSeoKeywords(keywordsText),
        canonicalUrl: seo.canonicalUrl || null,
        robotsIndex: seo.robotsIndex ?? true,
        robotsFollow: seo.robotsFollow ?? true,
        ogTitle: seo.ogTitle || null,
        ogDescription: seo.ogDescription || null,
        ogImageId: seo.ogImageId || null,
        ogType: seo.ogType || null,
        twitterCard: seo.twitterCard || null,
        twitterTitle: seo.twitterTitle || null,
        twitterDescription: seo.twitterDescription || null,
        twitterImageId: seo.twitterImageId || null,
        structuredDataType: seo.structuredDataType || null,
        structuredDataJson: (seo.structuredDataJson as Record<string, unknown> | null) ?? null,
      });
      const next = { ...emptySeo(), ...updated } as SeoForm;
      setSeo(next);
      setKeywordsText(keywordsToText(next.keywordsJson));
      bustCmsCache();
      toast.success("SEO settings saved. Public page updates immediately after refresh.");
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
      <p className="mt-1 text-xs text-slate-500">
        {pageHint ||
          "Controls search title, description, social previews, robots, keywords, and JSON-LD for this page."}
      </p>

      <div className="mt-5 space-y-8">
        <section>
          <h4 className="text-xs font-bold tracking-wide text-slate-500 uppercase">Search engines</h4>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label="Meta title"
              hint={`${(seo.title ?? "").length}/60 · Recommended under 60 characters.`}
              className="sm:col-span-2"
            >
              <Input
                value={seo.title ?? ""}
                onChange={(e) => setSeo({ ...seo, title: e.target.value })}
                maxLength={70}
                placeholder="Page title shown in Google"
              />
            </Field>
            <Field
              label="Meta description"
              hint={`${(seo.description ?? "").length}/160 · Recommended under 160 characters.`}
              className="sm:col-span-2"
            >
              <Textarea
                value={seo.description ?? ""}
                onChange={(e) => setSeo({ ...seo, description: e.target.value })}
                maxLength={320}
                rows={3}
                placeholder="Snippet shown under the title in search results"
              />
            </Field>
            <Field
              label="Keywords"
              hint="Comma-separated. Used for meta keywords and internal SEO tooling."
              className="sm:col-span-2"
            >
              <Textarea
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
                rows={2}
                placeholder="agile training, ICP-ACC, SAFe certification"
              />
            </Field>
            <Field label="Canonical URL" hint="Absolute URL preferred. Leave blank to use the page path.">
              <Input
                value={seo.canonicalUrl ?? ""}
                onChange={(e) => setSeo({ ...seo, canonicalUrl: e.target.value })}
                placeholder="https://empiriclab.in/..."
              />
            </Field>
            <div className="flex flex-col justify-end gap-3 pb-1 sm:flex-row sm:items-center sm:gap-6">
              <Checkbox
                label="Allow indexing (robots index)"
                checked={seo.robotsIndex ?? true}
                onChange={(e) => setSeo({ ...seo, robotsIndex: e.target.checked })}
              />
              <Checkbox
                label="Allow following links"
                checked={seo.robotsFollow ?? true}
                onChange={(e) => setSeo({ ...seo, robotsFollow: e.target.checked })}
              />
            </div>
          </div>
        </section>

        <section>
          <h4 className="text-xs font-bold tracking-wide text-slate-500 uppercase">Open Graph (Facebook / LinkedIn)</h4>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="OG title">
              <Input
                value={seo.ogTitle ?? ""}
                onChange={(e) => setSeo({ ...seo, ogTitle: e.target.value })}
                placeholder="Defaults to meta title"
              />
            </Field>
            <Field label="OG type">
              <Select value={seo.ogType ?? ""} onChange={(e) => setSeo({ ...seo, ogType: e.target.value || null })}>
                <option value="">Default</option>
                <option value="website">website</option>
                <option value="article">article</option>
                <option value="product">product</option>
              </Select>
            </Field>
            <Field label="OG description" className="sm:col-span-2">
              <Textarea
                value={seo.ogDescription ?? ""}
                onChange={(e) => setSeo({ ...seo, ogDescription: e.target.value })}
                rows={2}
                placeholder="Defaults to meta description"
              />
            </Field>
            <div className="sm:col-span-2">
              <MediaPickerField
                label="OG image"
                folder="courses"
                value={
                  seo.ogImageId
                    ? { id: seo.ogImageId, url: seo.ogImageUrl || "" }
                    : null
                }
                onChange={(asset) =>
                  setSeo({
                    ...seo,
                    ogImageId: asset?.id ?? null,
                    ogImageUrl: asset?.url ?? asset?.cloudfrontUrl ?? null,
                  })
                }
              />
              <p className="mt-1.5 text-xs text-slate-500">Recommended 1200×630. Used in social link previews.</p>
            </div>
          </div>
        </section>

        <section>
          <h4 className="text-xs font-bold tracking-wide text-slate-500 uppercase">Twitter / X card</h4>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Card type">
              <Select
                value={seo.twitterCard ?? ""}
                onChange={(e) => setSeo({ ...seo, twitterCard: e.target.value || null })}
              >
                <option value="">Default (summary_large_image)</option>
                <option value="summary">summary</option>
                <option value="summary_large_image">summary_large_image</option>
              </Select>
            </Field>
            <Field label="Twitter title">
              <Input
                value={seo.twitterTitle ?? ""}
                onChange={(e) => setSeo({ ...seo, twitterTitle: e.target.value })}
                placeholder="Defaults to OG title"
              />
            </Field>
            <Field label="Twitter description" className="sm:col-span-2">
              <Textarea
                value={seo.twitterDescription ?? ""}
                onChange={(e) => setSeo({ ...seo, twitterDescription: e.target.value })}
                rows={2}
                placeholder="Defaults to OG description"
              />
            </Field>
            <div className="sm:col-span-2">
              <MediaPickerField
                label="Twitter image"
                folder="courses"
                value={
                  seo.twitterImageId
                    ? { id: seo.twitterImageId, url: seo.twitterImageUrl || "" }
                    : null
                }
                onChange={(asset) =>
                  setSeo({
                    ...seo,
                    twitterImageId: asset?.id ?? null,
                    twitterImageUrl: asset?.url ?? asset?.cloudfrontUrl ?? null,
                  })
                }
              />
              <p className="mt-1.5 text-xs text-slate-500">Optional. Falls back to the OG image when empty.</p>
            </div>
          </div>
        </section>

        <section>
          <h4 className="text-xs font-bold tracking-wide text-slate-500 uppercase">Structured data (JSON-LD)</h4>
          <p className="mt-1 text-xs text-slate-500">
            Optional schema.org markup injected as a JSON-LD script on the public page. Leave blank to keep
            built-in schemas (Organization / Course / FAQ).
          </p>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Schema type hint">
              <Select
                value={seo.structuredDataType ?? ""}
                onChange={(e) =>
                  setSeo({
                    ...seo,
                    structuredDataType: (e.target.value || null) as StructuredDataType | null,
                  })
                }
              >
                <option value="">None</option>
                {STRUCTURED_DATA_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t.replaceAll("_", " ")}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="sm:col-span-2">
              <JsonField
                key={`structured-${seo.id || "new"}`}
                label="Custom JSON-LD"
                hint='Valid JSON object, e.g. { "@type": "WebSite", "name": "…" }. @context is added automatically if missing.'
                value={seo.structuredDataJson}
                onChange={(value) =>
                  setSeo({
                    ...seo,
                    structuredDataJson: (value as Record<string, unknown> | null) ?? null,
                  })
                }
                rows={10}
              />
            </div>
          </div>
        </section>
      </div>

      <div className="mt-6">
        <Button variant="secondary" loading={saving} onClick={handleSave}>
          Save SEO settings
        </Button>
      </div>
    </Card>
  );
}
