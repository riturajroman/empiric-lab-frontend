"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import {
  adminReferenceBooks,
  type AdminReferenceBooksPage,
  type AdminMediaAsset,
} from "@/lib/admin-api";
import { Button, Card, Field, Input, PageHeader, Spinner, Textarea } from "@/components/admin/ui";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import { FeatureListEditor } from "@/components/admin/HomeStructuredFields";
import { SeoPanel } from "@/components/admin/SeoPanel";
import { ComingSoonSettingsCard } from "@/components/admin/ComingSoonSettingsCard";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { bustCmsCache } from "@/lib/cms-revalidate";

type TabKey = "hero" | "explorer" | "cta" | "coming-soon" | "seo";

const TABS: { key: TabKey; label: string }[] = [
  { key: "hero", label: "Hero" },
  { key: "explorer", label: "Explorer" },
  { key: "cta", label: "CTA" },
  { key: "coming-soon", label: "Coming soon" },
  { key: "seo", label: "SEO" },
];

function asObj(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function str(obj: Record<string, unknown>, key: string): string {
  const v = obj[key];
  return typeof v === "string" ? v : "";
}

function ctaObj(obj: Record<string, unknown>, key: string): { label: string; href: string } {
  const raw = asObj(obj[key]);
  return { label: str(raw, "label"), href: str(raw, "href") };
}

/**
 * Reference books listing page settings — hero, explorer copy, counselling CTA,
 * webinars strip headings, and SEO. Book cards and categories are managed separately.
 */
export default function ReferenceBooksPageSettings() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";

  const [tab, setTab] = useState<TabKey>("hero");
  const [page, setPage] = useState<AdminReferenceBooksPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    adminReferenceBooks
      .getPage()
      .then((data) => !cancelled && setPage(data))
      .catch((err) => !cancelled && toast.error(errorMessage(err, "Could not load page settings.")))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function patchHero(patch: Record<string, unknown>) {
    setPage((prev) => {
      if (!prev) return prev;
      return { ...prev, heroJson: { ...asObj(prev.heroJson), ...patch } };
    });
  }

  function patchExplorer(patch: Record<string, unknown>) {
    setPage((prev) => {
      if (!prev) return prev;
      return { ...prev, explorerJson: { ...asObj(prev.explorerJson), ...patch } };
    });
  }

  function patchCta(patch: Record<string, unknown>) {
    setPage((prev) => {
      if (!prev) return prev;
      return { ...prev, ctaJson: { ...asObj(prev.ctaJson), ...patch } };
    });
  }

  function patchComingSoon(patch: Record<string, unknown>) {
    setPage((prev) => (prev ? { ...prev, comingSoonJson: { ...asObj(prev.comingSoonJson), ...patch } } : prev));
  }

  async function handleSave() {
    if (!page) return;
    setSaving(true);
    try {
      const updated = await adminReferenceBooks.updatePage({
        heroJson: page.heroJson,
        explorerJson: page.explorerJson,
        ctaJson: page.ctaJson,
        webinarsStripJson: page.webinarsStripJson,
        comingSoonJson: page.comingSoonJson,
      });
      setPage((prev) => (prev ? { ...prev, ...updated } : updated));
      bustCmsCache();
      toast.success("Page settings saved.");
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

  if (!page) {
    return (
      <div className="py-12 text-center text-sm text-slate-500">
        Could not load Reference Books page settings.
      </div>
    );
  }

  const hero = asObj(page.heroJson);
  const explorer = asObj(page.explorerJson);
  const cta = asObj(page.ctaJson);
  const comingSoon = asObj(page.comingSoonJson);
  const enrolled = asObj(hero.enrolled);
  const rawAvatarIds = Array.isArray(enrolled.avatarMediaIds)
    ? (enrolled.avatarMediaIds as string[]).filter((id) => typeof id === "string")
    : [];
  const rawAvatarUrls = Array.isArray(enrolled.avatars)
    ? (enrolled.avatars as string[]).filter((u) => typeof u === "string")
    : [];
  const maxAvatarLen = Math.max(rawAvatarIds.length, rawAvatarUrls.length);
  const avatarItems = Array.from({ length: maxAvatarLen }, (_, i) => ({
    id: rawAvatarIds[i] ?? "",
    url: rawAvatarUrls[i] ?? "",
  }));
  const primaryCta = ctaObj(hero, "primaryCta");
  const secondaryCta = ctaObj(hero, "secondaryCta");

  return (
    <div>
      <PageHeader
        title="Reference Books — Page Settings"
        description="Hero, explorer intro, counselling CTA, and SEO for /resources/reference-books."
        actions={
          <Link
            href="/admin/resources/reference-books"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft className="size-4" strokeWidth={2} /> Back to Reference Books
          </Link>
        }
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
              tab === t.key ? "bg-primary-700 text-white" : "bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "hero" ? (
        <div className="space-y-6">
          <Card>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Heading" className="sm:col-span-2">
                <Input
                  value={str(hero, "heading")}
                  onChange={(e) => patchHero({ heading: e.target.value })}
                  disabled={!canManage}
                />
              </Field>
              <Field label="Subtext" className="sm:col-span-2">
                <Textarea
                  value={str(hero, "subtext")}
                  onChange={(e) => patchHero({ subtext: e.target.value })}
                  disabled={!canManage}
                />
              </Field>
              <Field label="Primary CTA label">
                <Input
                  value={primaryCta.label}
                  onChange={(e) => patchHero({ primaryCta: { ...primaryCta, label: e.target.value } })}
                  disabled={!canManage}
                />
              </Field>
              <Field label="Primary CTA link">
                <Input
                  value={primaryCta.href}
                  onChange={(e) => patchHero({ primaryCta: { ...primaryCta, href: e.target.value } })}
                  disabled={!canManage}
                />
              </Field>
              <Field label="Secondary CTA label">
                <Input
                  value={secondaryCta.label}
                  onChange={(e) => patchHero({ secondaryCta: { ...secondaryCta, label: e.target.value } })}
                  disabled={!canManage}
                />
              </Field>
              <Field label="Secondary CTA link">
                <Input
                  value={secondaryCta.href}
                  onChange={(e) => patchHero({ secondaryCta: { ...secondaryCta, href: e.target.value } })}
                  disabled={!canManage}
                />
              </Field>
              <Field label="Social proof label" className="sm:col-span-2">
                <Input
                  value={str(enrolled, "label")}
                  onChange={(e) =>
                    patchHero({
                      enrolled: {
                        ...enrolled,
                        label: e.target.value,
                        avatarMediaIds: avatarItems.map((a) => a.id),
                        avatars: avatarItems.map((a) => a.url),
                      },
                    })
                  }
                  disabled={!canManage}
                  placeholder="e.g. 144,000+ Learners"
                />
              </Field>
              <div className="sm:col-span-2 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-800">Trusted-by avatars</span>
                  {canManage ? (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => {
                        const next = [...avatarItems, { id: "", url: "" }];
                        patchHero({
                          enrolled: {
                            ...enrolled,
                            label: str(enrolled, "label"),
                            avatarMediaIds: next.map((a) => a.id),
                            avatars: next.map((a) => a.url),
                          },
                        });
                      }}
                    >
                      <Plus className="size-3.5" /> Add avatar
                    </Button>
                  ) : null}
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {avatarItems.map((item, index) => (
                    <div key={index} className="rounded-xl border border-slate-200 p-3">
                      <MediaPickerField
                        label={`Avatar ${index + 1}`}
                        value={
                          item.id || item.url
                            ? { id: item.id, url: item.url }
                            : null
                        }
                        onChange={(asset: AdminMediaAsset | null) => {
                          const next = [...avatarItems];
                          if (!asset) {
                            next.splice(index, 1);
                          } else {
                            next[index] = { id: asset.id, url: asset.url ?? "" };
                          }
                          patchHero({
                            enrolled: {
                              ...enrolled,
                              label: str(enrolled, "label"),
                              avatarMediaIds: next.map((a) => a.id),
                              avatars: next.map((a) => a.url),
                            },
                          });
                        }}
                      />
                      {canManage ? (
                        <button
                          type="button"
                          className="mt-2 inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                          onClick={() => {
                            const next = avatarItems.filter((_, i) => i !== index);
                            patchHero({
                              enrolled: {
                                ...enrolled,
                                label: str(enrolled, "label"),
                                avatarMediaIds: next.map((a) => a.id),
                                avatars: next.map((a) => a.url),
                              },
                            });
                          }}
                        >
                          <Trash2 className="size-3.5" /> Remove
                        </button>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
              <FeatureListEditor
                label="Feature bullets"
                value={hero.features}
                onChange={(features) => patchHero({ features })}
                disabled={!canManage}
              />
              <div className="sm:col-span-2">
                <MediaPickerField
                  label="Hero image"
                  withAlt
                  value={
                    typeof hero.heroMediaId === "string" && hero.heroMediaId
                      ? {
                          id: hero.heroMediaId,
                          url: str(hero, "heroImage"),
                          altText: str(hero, "heroImageAlt"),
                        }
                      : str(hero, "heroImage")
                        ? { id: "", url: str(hero, "heroImage"), altText: str(hero, "heroImageAlt") }
                        : null
                  }
                  onChange={(asset: AdminMediaAsset | null) =>
                    patchHero({
                      heroMediaId: asset?.id ?? null,
                      heroImage: asset?.url ?? "",
                      heroImageAlt: asset?.altText ?? asset?.alt ?? str(hero, "heroImageAlt"),
                    })
                  }
                />
              </div>
            </div>
          </Card>
          {canManage ? (
            <Button loading={saving} onClick={handleSave}>
              Save hero
            </Button>
          ) : null}
        </div>
      ) : null}

      {tab === "explorer" ? (
        <div className="space-y-6">
          <Card>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Eyebrow / subheading">
                <Input
                  value={str(explorer, "eyebrow")}
                  onChange={(e) => patchExplorer({ eyebrow: e.target.value })}
                  disabled={!canManage}
                />
              </Field>
              <Field label="Grid label">
                <Input
                  value={str(explorer, "gridLabel")}
                  onChange={(e) => patchExplorer({ gridLabel: e.target.value })}
                  disabled={!canManage}
                  placeholder="Books"
                />
              </Field>
              <Field label="Heading" className="sm:col-span-2">
                <Input
                  value={str(explorer, "heading")}
                  onChange={(e) => patchExplorer({ heading: e.target.value })}
                  disabled={!canManage}
                />
              </Field>
              <Field label="Description" className="sm:col-span-2">
                <Textarea
                  value={str(explorer, "description")}
                  onChange={(e) => patchExplorer({ description: e.target.value })}
                  disabled={!canManage}
                />
              </Field>
            </div>
          </Card>
          {canManage ? (
            <Button loading={saving} onClick={handleSave}>
              Save explorer
            </Button>
          ) : null}
        </div>
      ) : null}

      {tab === "cta" ? (
        <div className="space-y-6">
          <Card>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Eyebrow">
                <Input value={str(cta, "eyebrow")} onChange={(e) => patchCta({ eyebrow: e.target.value })} disabled={!canManage} />
              </Field>
              <Field label="CTA label">
                <Input value={str(cta, "ctaLabel")} onChange={(e) => patchCta({ ctaLabel: e.target.value })} disabled={!canManage} />
              </Field>
              <Field label="Heading" className="sm:col-span-2">
                <Input value={str(cta, "heading")} onChange={(e) => patchCta({ heading: e.target.value })} disabled={!canManage} />
              </Field>
              <Field label="CTA link" className="sm:col-span-2">
                <Input value={str(cta, "ctaHref")} onChange={(e) => patchCta({ ctaHref: e.target.value })} disabled={!canManage} />
              </Field>
              <div className="sm:col-span-2">
                <MediaPickerField
                  label="CTA image"
                  withAlt
                  value={
                    typeof cta.imageMediaId === "string" && cta.imageMediaId
                      ? { id: cta.imageMediaId, url: str(cta, "image"), altText: str(cta, "imageAlt") }
                      : str(cta, "image")
                        ? { id: "", url: str(cta, "image"), altText: str(cta, "imageAlt") }
                        : null
                  }
                  onChange={(asset: AdminMediaAsset | null) =>
                    patchCta({
                      imageMediaId: asset?.id ?? null,
                      image: asset?.url ?? "",
                      imageAlt: asset?.altText ?? asset?.alt ?? str(cta, "imageAlt"),
                    })
                  }
                />
              </div>
            </div>
          </Card>
          {canManage ? (
            <Button loading={saving} onClick={handleSave}>
              Save CTA
            </Button>
          ) : null}
        </div>
      ) : null}

      {tab === "coming-soon" ? (
        <ComingSoonSettingsCard
          value={comingSoon}
          onChange={patchComingSoon}
          onSave={handleSave}
          saving={saving}
          disabled={!canManage}
          hint="When enabled, /resources/reference-books shows this coming-soon copy instead of the book listing."
        />
      ) : null}

      {tab === "seo" ? <SeoPanel entityType="ReferenceBooksPage" entityId={page.id} /> : null}
    </div>
  );
}
