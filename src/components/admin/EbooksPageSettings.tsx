"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import {
  adminFreeEbooks,
  type AdminFreeEbooksPage,
  type AdminMediaAsset,
} from "@/lib/admin-api";
import {
  Button,
  Card,
  Field,
  Input,
  PageHeader,
  Spinner,
  Textarea,
} from "@/components/admin/ui";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import { IconPickerField } from "@/components/admin/IconPickerField";
import { FeatureListEditor } from "@/components/admin/HomeStructuredFields";
import {
  ToneColorPicker,
  HERO_STAT_TONE_SWATCHES,
} from "@/components/admin/ToneColorPicker";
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
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function str(obj: Record<string, unknown>, key: string): string {
  const v = obj[key];
  return typeof v === "string" ? v : "";
}

/**
 * Free E-Books listing page settings — hero, explorer copy, counselling CTA,
 * webinars strip headings, and SEO. Ebook cards and categories are managed separately.
 */
export default function EbooksPageSettings() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";

  const [tab, setTab] = useState<TabKey>("hero");
  const [page, setPage] = useState<AdminFreeEbooksPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    adminFreeEbooks
      .getPage()
      .then((data) => !cancelled && setPage(data))
      .catch(
        (err) =>
          !cancelled &&
          toast.error(errorMessage(err, "Could not load page settings.")),
      )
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
      return {
        ...prev,
        explorerJson: { ...asObj(prev.explorerJson), ...patch },
      };
    });
  }

  function patchCta(patch: Record<string, unknown>) {
    setPage((prev) => {
      if (!prev) return prev;
      return { ...prev, ctaJson: { ...asObj(prev.ctaJson), ...patch } };
    });
  }

  function patchComingSoon(patch: Record<string, unknown>) {
    setPage((prev) =>
      prev
        ? {
            ...prev,
            comingSoonJson: { ...asObj(prev.comingSoonJson), ...patch },
          }
        : prev,
    );
  }

  async function handleSave() {
    if (!page) return;
    setSaving(true);
    try {
      const updated = await adminFreeEbooks.updatePage({
        heroJson: page.heroJson ?? {},
        explorerJson: page.explorerJson ?? {},
        ctaJson: page.ctaJson ?? {},
        webinarsStripJson: page.webinarsStripJson ?? {},
        comingSoonJson: page.comingSoonJson ?? {},
      });
      setPage(updated);
      bustCmsCache();
      toast.success("Saved.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading || !page) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  const hero = asObj(page.heroJson);
  const explorer = asObj(page.explorerJson);
  const cta = asObj(page.ctaJson);
  const comingSoon = asObj(page.comingSoonJson);
  const enrolled = asObj(hero.enrolled);
  const rawAvatarIds = Array.isArray(enrolled.avatarMediaIds)
    ? (enrolled.avatarMediaIds as string[]).filter(
        (id) => typeof id === "string",
      )
    : [];
  const rawAvatarUrls = Array.isArray(enrolled.avatars)
    ? (enrolled.avatars as string[]).filter((u) => typeof u === "string")
    : [];
  const maxAvatarLen = Math.max(rawAvatarIds.length, rawAvatarUrls.length);
  const avatarItems = Array.from({ length: maxAvatarLen }, (_, i) => ({
    id: rawAvatarIds[i] ?? "",
    url: rawAvatarUrls[i] ?? "",
  }));
  const stats = Array.isArray(hero.stats)
    ? (hero.stats as Record<string, unknown>[]).filter(
        (s) => s && typeof s === "object",
      )
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Free E-Books — Page Settings"
        description="Hero, explorer copy, counselling CTA, webinars strip, and SEO metadata."
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/admin/resources/free-ebooks"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft className="size-3.5" /> Back to Free E-Books
            </Link>
            {canManage && tab !== "seo" && tab !== "coming-soon" ? (
              <Button onClick={handleSave} loading={saving}>
                Save Changes
              </Button>
            ) : null}
          </div>
        }
      />

      <div className="border-b border-slate-200">
        <nav className="-mb-px flex gap-6">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`border-b-2 pb-3 text-sm font-semibold transition-colors ${
                tab === t.key
                  ? "border-primary-700 text-primary-700"
                  : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </div>

      {tab === "hero" ? (
        <div className="space-y-6">
          <Card>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="Heading">
                  <Input
                    value={str(hero, "heading")}
                    onChange={(e) => patchHero({ heading: e.target.value })}
                    placeholder="e.g. Free E-Books to Accelerate Your Agile Journey"
                  />
                </Field>
              </div>

              <div className="sm:col-span-2">
                <Field label="Subtext / Description">
                  <Textarea
                    value={str(hero, "subtext")}
                    onChange={(e) => patchHero({ subtext: e.target.value })}
                    rows={3}
                    placeholder="Short introductory description under the heading"
                  />
                </Field>
              </div>

              <MediaPickerField
                label="Hero Image"
                accept="image"
                value={
                  hero.heroMediaId
                    ? {
                        id: String(hero.heroMediaId),
                        url: str(hero, "heroImage") || "/placeholder.svg",
                      }
                    : null
                }
                onChange={(asset: AdminMediaAsset | null) =>
                  patchHero({
                    heroMediaId: asset?.id ?? null,
                    heroImage: asset?.url ?? "",
                  })
                }
              />

              <Field label="Hero Image Alt Text">
                <Input
                  value={str(hero, "heroImageAlt")}
                  onChange={(e) => patchHero({ heroImageAlt: e.target.value })}
                  placeholder="e.g. Free E-Books at Empiric"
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
                />
              </Field>
              <div className="sm:col-span-2 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-800">
                    Trusted-by avatars
                  </span>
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
                    <div
                      key={index}
                      className="rounded-xl border border-slate-200 p-3"
                    >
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
                            next[index] = {
                              id: asset.id,
                              url: asset.url ?? "",
                            };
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
                            const next = avatarItems.filter(
                              (_, i) => i !== index,
                            );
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
              <div className="sm:col-span-2 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-800">
                    Hero stats
                  </span>
                  {canManage ? (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() =>
                        patchHero({
                          stats: [
                            ...stats,
                            {
                              id: `stat-${stats.length + 1}`,
                              value: "",
                              label: "",
                              icon: "lucide:user",
                              tone: "green",
                            },
                          ],
                        })
                      }
                    >
                      <Plus className="size-3.5" /> Add stat
                    </Button>
                  ) : null}
                </div>
                {stats.map((stat, index) => (
                  <div
                    key={String(stat.id ?? index)}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                        Stat {index + 1}
                      </span>
                      {canManage ? (
                        <button
                          type="button"
                          className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                          onClick={() =>
                            patchHero({
                              stats: stats.filter((_, i) => i !== index),
                            })
                          }
                        >
                          Remove
                        </button>
                      ) : null}
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Field label="Value">
                        <Input
                          value={
                            typeof stat.value === "string" ? stat.value : ""
                          }
                          disabled={!canManage}
                          onChange={(e) => {
                            const next = [...stats];
                            next[index] = { ...stat, value: e.target.value };
                            patchHero({ stats: next });
                          }}
                        />
                      </Field>
                      <Field label="Label">
                        <Input
                          value={
                            typeof stat.label === "string" ? stat.label : ""
                          }
                          disabled={!canManage}
                          onChange={(e) => {
                            const next = [...stats];
                            next[index] = { ...stat, label: e.target.value };
                            patchHero({ stats: next });
                          }}
                        />
                      </Field>
                      <div className="sm:col-span-2">
                        <IconPickerField
                          label="Icon"
                          value={
                            typeof stat.icon === "string"
                              ? stat.icon
                              : "lucide:user"
                          }
                          disabled={!canManage}
                          onChange={(icon) => {
                            const next = [...stats];
                            next[index] = {
                              ...stat,
                              icon: icon || "lucide:user",
                            };
                            patchHero({ stats: next });
                          }}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <ToneColorPicker
                          label="Tone"
                          value={
                            typeof stat.tone === "string" ? stat.tone : "green"
                          }
                          onChange={(tone) => {
                            const next = [...stats];
                            next[index] = { ...stat, tone };
                            patchHero({ stats: next });
                          }}
                          disabled={!canManage}
                          swatches={HERO_STAT_TONE_SWATCHES}
                          allowCustom
                          hint="Preset accents or pick any custom color."
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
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
                        ? {
                            id: "",
                            url: str(hero, "heroImage"),
                            altText: str(hero, "heroImageAlt"),
                          }
                        : null
                  }
                  onChange={(asset) =>
                    patchHero({
                      heroMediaId: asset?.id ?? null,
                      heroImage: asset?.url ?? "",
                      heroImageAlt:
                        asset?.altText ??
                        asset?.alt ??
                        str(hero, "heroImageAlt"),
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
                  placeholder="Ebooks"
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
                  onChange={(e) =>
                    patchExplorer({ description: e.target.value })
                  }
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
                <Input
                  value={str(cta, "eyebrow")}
                  onChange={(e) => patchCta({ eyebrow: e.target.value })}
                  disabled={!canManage}
                />
              </Field>
              <Field label="CTA label">
                <Input
                  value={str(cta, "ctaLabel")}
                  onChange={(e) => patchCta({ ctaLabel: e.target.value })}
                  disabled={!canManage}
                />
              </Field>
              <Field label="Heading" className="sm:col-span-2">
                <Input
                  value={str(cta, "heading")}
                  onChange={(e) => patchCta({ heading: e.target.value })}
                  disabled={!canManage}
                />
              </Field>
              <Field label="CTA link" className="sm:col-span-2">
                <Input
                  value={str(cta, "ctaHref")}
                  onChange={(e) => patchCta({ ctaHref: e.target.value })}
                  disabled={!canManage}
                />
              </Field>
              <div className="sm:col-span-2">
                <MediaPickerField
                  label="CTA image"
                  withAlt
                  value={
                    typeof cta.imageMediaId === "string" && cta.imageMediaId
                      ? {
                          id: cta.imageMediaId,
                          url: str(cta, "image"),
                          altText: str(cta, "imageAlt"),
                        }
                      : str(cta, "image")
                        ? {
                            id: "",
                            url: str(cta, "image"),
                            altText: str(cta, "imageAlt"),
                          }
                        : null
                  }
                  onChange={(asset) =>
                    patchCta({
                      imageMediaId: asset?.id ?? null,
                      image: asset?.url ?? "",
                      imageAlt:
                        asset?.altText ?? asset?.alt ?? str(cta, "imageAlt"),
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
          hint="When enabled, /resources/free-ebooks shows this coming-soon copy instead of the book listing."
        />
      ) : null}

      {tab === "seo" ? (
        <SeoPanel entityType="FreeEbooksPage" entityId={page.id} />
      ) : null}
    </div>
  );
}

export const FreeEbooksPageSettings = EbooksPageSettings;
