"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import {
  adminFreeTools,
  type AdminFreeToolsPage,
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

function ctaObj(
  obj: Record<string, unknown>,
  key: string,
): { label: string; href: string } {
  const raw = asObj(obj[key]);
  return { label: str(raw, "label"), href: str(raw, "href") };
}

/**
 * Free Tools & Techniques listing page settings — hero, explorer copy, counselling CTA,
 * webinars strip headings, and SEO. Tool cards and categories are managed separately.
 */
export default function FreeToolsPageSettings() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";

  const [tab, setTab] = useState<TabKey>("hero");
  const [page, setPage] = useState<AdminFreeToolsPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    adminFreeTools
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
      const updated = await adminFreeTools.updatePage({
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
      <div className="flex h-64 items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!page) {
    return (
      <div className="py-12 text-center text-sm text-slate-500">
        Could not load Free Tools page settings.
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
  const primaryCta = ctaObj(hero, "primaryCta");
  const secondaryCta = ctaObj(hero, "secondaryCta");
  const stats = Array.isArray(hero.stats)
    ? (hero.stats as Record<string, unknown>[])
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Free Tools & Techniques Page Settings"
        description="Manage the hero banner, explorer copy, counselling CTA, webinars strip, and SEO metadata."
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/admin/resources/free-tools-and-techniques"
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft className="size-3.5" /> Back to Tools & Techniques
            </Link>
            {canManage && tab !== "seo" && tab !== "coming-soon" ? (
              <Button
                onClick={handleSave}
                loading={saving}
                className="cursor-pointer"
              >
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
              className={`cursor-pointer border-b-2 pb-3 text-sm font-semibold transition-colors ${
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
        <Card className="space-y-6 p-6">
          <h3 className="font-heading text-base font-bold text-slate-900">
            Hero Section
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Heading">
                <Input
                  value={str(hero, "heading")}
                  onChange={(e) => patchHero({ heading: e.target.value })}
                  placeholder="e.g. Free Tools & Techniques to Accelerate Your Agile Journey"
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
                placeholder="e.g. Free Tools and Techniques at Empiric"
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
                placeholder="e.g. 144,000+ Learners"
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
                    className="cursor-pointer"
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

            <div className="sm:col-span-2">
              <FeatureListEditor
                label="Feature bullets"
                value={hero.features}
                onChange={(features) => patchHero({ features })}
                disabled={!canManage}
              />
            </div>

            <div className="sm:col-span-2">
              <h4 className="mb-2 font-heading text-sm font-bold text-slate-800">
                Primary CTA
              </h4>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Label">
                  <Input
                    value={primaryCta.label}
                    onChange={(e) =>
                      patchHero({
                        primaryCta: { ...primaryCta, label: e.target.value },
                      })
                    }
                    placeholder="e.g. Browse Tools"
                  />
                </Field>
                <Field label="Target Link / Anchor">
                  <Input
                    value={primaryCta.href}
                    onChange={(e) =>
                      patchHero({
                        primaryCta: { ...primaryCta, href: e.target.value },
                      })
                    }
                    placeholder="e.g. #resources"
                  />
                </Field>
              </div>
            </div>

            <div className="sm:col-span-2">
              <h4 className="mb-2 font-heading text-sm font-bold text-slate-800">
                Secondary CTA
              </h4>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Label">
                  <Input
                    value={secondaryCta.label}
                    onChange={(e) =>
                      patchHero({
                        secondaryCta: {
                          ...secondaryCta,
                          label: e.target.value,
                        },
                      })
                    }
                    placeholder="e.g. Contact Learning Advisor"
                  />
                </Field>
                <Field label="Target Link">
                  <Input
                    value={secondaryCta.href}
                    onChange={(e) =>
                      patchHero({
                        secondaryCta: { ...secondaryCta, href: e.target.value },
                      })
                    }
                    placeholder="e.g. /contact-us"
                  />
                </Field>
              </div>
            </div>

            <div className="sm:col-span-2">
              <div className="mb-2 flex items-center justify-between">
                <h4 className="font-heading text-sm font-bold text-slate-800">
                  Stats Counter Cards ({stats.length})
                </h4>
                {stats.length < 6 ? (
                  <Button
                    type="button"
                    variant="secondary"
                    className="cursor-pointer"
                    onClick={() =>
                      patchHero({
                        stats: [
                          ...stats,
                          {
                            id: `stat-${Date.now()}`,
                            value: "100+",
                            label: "New Stat",
                            icon: "lucide:award",
                            tone: "blue",
                          },
                        ],
                      })
                    }
                  >
                    <Plus className="size-3.5" /> Add Stat
                  </Button>
                ) : null}
              </div>

              <div className="space-y-3">
                {stats.map((s, idx) => (
                  <div
                    key={String(s.id ?? idx)}
                    className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3"
                  >
                    <div className="w-28">
                      <Field label="Value">
                        <Input
                          value={str(s, "value")}
                          onChange={(e) => {
                            const copy = [...stats];
                            copy[idx] = { ...copy[idx], value: e.target.value };
                            patchHero({ stats: copy });
                          }}
                          placeholder="e.g. 500K+"
                        />
                      </Field>
                    </div>

                    <div className="flex-1 min-w-40">
                      <Field label="Label">
                        <Input
                          value={str(s, "label")}
                          onChange={(e) => {
                            const copy = [...stats];
                            copy[idx] = { ...copy[idx], label: e.target.value };
                            patchHero({ stats: copy });
                          }}
                          placeholder="e.g. Professionals Enrolled"
                        />
                      </Field>
                    </div>

                    <div className="w-48">
                      <IconPickerField
                        label="Icon"
                        value={str(s, "icon") || "lucide:user"}
                        onChange={(icon) => {
                          const copy = [...stats];
                          copy[idx] = { ...copy[idx], icon };
                          patchHero({ stats: copy });
                        }}
                      />
                    </div>

                    <div className="w-48">
                      <ToneColorPicker
                        label="Color Tone"
                        value={str(s, "tone") || "blue"}
                        swatches={HERO_STAT_TONE_SWATCHES}
                        onChange={(tone) => {
                          const copy = [...stats];
                          copy[idx] = { ...copy[idx], tone };
                          patchHero({ stats: copy });
                        }}
                      />
                    </div>

                    <button
                      type="button"
                      aria-label="Remove stat"
                      className="cursor-pointer self-end rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      onClick={() =>
                        patchHero({
                          stats: stats.filter((_, i) => i !== idx),
                        })
                      }
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>
      ) : null}

      {tab === "explorer" ? (
        <Card className="space-y-4 p-6">
          <h3 className="font-heading text-base font-bold text-slate-900">
            Explorer & Category Filter Copy
          </h3>

          <Field label="Eyebrow Text">
            <Input
              value={str(explorer, "eyebrow")}
              onChange={(e) => patchExplorer({ eyebrow: e.target.value })}
              placeholder="e.g. PRACTICAL TOOLKITS"
            />
          </Field>

          <Field label="Heading">
            <Input
              value={str(explorer, "heading")}
              onChange={(e) => patchExplorer({ heading: e.target.value })}
              placeholder="e.g. Free Tools, Frameworks & Templates"
            />
          </Field>

          <Field label="Description">
            <Textarea
              value={str(explorer, "description")}
              onChange={(e) => patchExplorer({ description: e.target.value })}
              rows={3}
              placeholder="e.g. Filter by category, find what you need, and download instantly."
            />
          </Field>

          <Field label="Grid Section Label (Accessibility)">
            <Input
              value={str(explorer, "gridLabel")}
              onChange={(e) => patchExplorer({ gridLabel: e.target.value })}
              placeholder="e.g. Free Tools & Techniques Directory"
            />
          </Field>
        </Card>
      ) : null}

      {tab === "cta" ? (
        <Card className="space-y-4 p-6">
          <h3 className="font-heading text-base font-bold text-slate-900">
            Bottom Counselling CTA Banner
          </h3>

          <Field label="Eyebrow Text">
            <Input
              value={str(cta, "eyebrow")}
              onChange={(e) => patchCta({ eyebrow: e.target.value })}
              placeholder="e.g. NEED GUIDANCE?"
            />
          </Field>

          <Field label="Heading">
            <Input
              value={str(cta, "heading")}
              onChange={(e) => patchCta({ heading: e.target.value })}
              placeholder="e.g. Looking for Personalized Training or Enterprise Solutions?"
            />
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="CTA Button Label">
              <Input
                value={str(cta, "ctaLabel")}
                onChange={(e) => patchCta({ ctaLabel: e.target.value })}
                placeholder="e.g. Talk to an Expert"
              />
            </Field>

            <Field label="CTA Link">
              <Input
                value={str(cta, "ctaHref")}
                onChange={(e) => patchCta({ ctaHref: e.target.value })}
                placeholder="e.g. /contact-us"
              />
            </Field>
          </div>

          <MediaPickerField
            label="Banner Side Graphic"
            accept="image"
            value={
              cta.imageMediaId
                ? {
                    id: String(cta.imageMediaId),
                    url: str(cta, "image") || "/placeholder.svg",
                  }
                : null
            }
            onChange={(asset: AdminMediaAsset | null) =>
              patchCta({
                imageMediaId: asset?.id ?? null,
                image: asset?.url ?? "",
              })
            }
          />
        </Card>
      ) : null}

      {tab === "coming-soon" ? (
        <ComingSoonSettingsCard
          value={comingSoon}
          onChange={patchComingSoon}
          onSave={handleSave}
          saving={saving}
          disabled={!canManage}
          hint="When enabled, /resources/free-tools-and-techniques shows this coming-soon copy instead of the tool directory."
        />
      ) : null}

      {tab === "seo" ? (
        <SeoPanel entityType="FreeToolsPage" entityId={page.id} />
      ) : null}
    </div>
  );
}
