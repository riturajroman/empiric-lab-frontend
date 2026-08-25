"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import {
  adminPodcasts,
  type AdminPodcastsPage,
  type AdminMediaAsset,
} from "@/lib/admin-api";
import { Button, Card, Field, Input, PageHeader, Spinner, Textarea } from "@/components/admin/ui";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import { FeatureListEditor } from "@/components/admin/HomeStructuredFields";
import { IconPickerField } from "@/components/admin/IconPickerField";
import { ToneColorPicker, HERO_STAT_TONE_SWATCHES } from "@/components/admin/ToneColorPicker";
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

function ctaObj(obj: Record<string, unknown>, key: string): { label: string; href: string } {
  const raw = asObj(obj[key]);
  return { label: str(raw, "label"), href: str(raw, "href") };
}

let idSeq = 0;
function nextUniqueId(prefix: string): string {
  idSeq += 1;
  return `${prefix}-${idSeq}`;
}

export default function PodcastsPageSettings() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";

  const [tab, setTab] = useState<TabKey>("hero");
  const [page, setPage] = useState<AdminPodcastsPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    adminPodcasts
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
    setPage((prev) =>
      prev ? { ...prev, comingSoonJson: { ...asObj(prev.comingSoonJson), ...patch } } : prev,
    );
  }

  async function handleSave() {
    if (!page) return;
    setSaving(true);
    try {
      const updated = await adminPodcasts.updatePage({
        heroJson: page.heroJson,
        explorerJson: page.explorerJson,
        ctaJson: page.ctaJson,
        comingSoonJson: page.comingSoonJson,
      });
      setPage(updated);
      bustCmsCache();
      toast.success("Podcasts page settings saved.");
    } catch (err) {
      toast.error(errorMessage(err, "Failed to save settings."));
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
  const primaryCta = ctaObj(hero, "primaryCta");
  const secondaryCta = ctaObj(hero, "secondaryCta");
  const enrolled = asObj(hero.enrolled);
  const avatarIds: string[] = Array.isArray(enrolled.avatarMediaIds)
    ? (enrolled.avatarMediaIds as string[])
    : [];
  const avatarUrls: string[] = Array.isArray(enrolled.avatars)
    ? (enrolled.avatars as string[])
    : [];
  const maxAvatars = Math.max(avatarIds.length, avatarUrls.length);
  const avatarSlots = Array.from({ length: maxAvatars }, (_, i) => ({
    id: avatarIds[i] ?? "",
    url: avatarUrls[i] ?? "",
  }));

  const stats = Array.isArray(hero.stats)
    ? (hero.stats as Record<string, unknown>[])
    : [];
  const features = Array.isArray(hero.features)
    ? (hero.features as Record<string, unknown>[])
    : [];

  const explorer = asObj(page.explorerJson);
  const cta = asObj(page.ctaJson);
  const comingSoon = asObj(page.comingSoonJson);

  return (
    <div>
      <PageHeader
        title="Podcasts Page Settings"
        description="Hero, explorer copy, CTA, coming soon banner, and SEO for /podcasts."
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/admin/resources/podcasts"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <ArrowLeft className="size-4" strokeWidth={2} /> Back to Podcasts
            </Link>
          </div>
        }
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
              tab === t.key
                ? "bg-primary-700 text-white"
                : "bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "hero" ? (
        <div className="space-y-6">
          <Card>
            <h3 className="font-heading text-base font-bold text-slate-900 mb-4">
              Hero Content & Copy
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Heading / Title" required className="sm:col-span-2">
                <Input
                  value={str(hero, "heading") || str(hero, "title")}
                  onChange={(e) =>
                    patchHero({ heading: e.target.value, title: e.target.value })
                  }
                  placeholder="e.g. Empiric Podcasts & Tech Discussions"
                  disabled={!canManage}
                />
              </Field>

              <Field label="Subtext / Description" className="sm:col-span-2">
                <Textarea
                  value={str(hero, "subtext") || str(hero, "description")}
                  onChange={(e) =>
                    patchHero({ subtext: e.target.value, description: e.target.value })
                  }
                  placeholder="Deep dives with industry practitioners, enterprise leaders, and technical experts..."
                  disabled={!canManage}
                  rows={3}
                />
              </Field>

              <Field label="Primary CTA Label">
                <Input
                  value={primaryCta.label || "Explore Episodes"}
                  onChange={(e) =>
                    patchHero({
                      primaryCta: { ...primaryCta, label: e.target.value },
                    })
                  }
                  disabled={!canManage}
                />
              </Field>

              <Field label="Primary CTA Link">
                <Input
                  value={primaryCta.href || "#episodes"}
                  onChange={(e) =>
                    patchHero({
                      primaryCta: { ...primaryCta, href: e.target.value },
                    })
                  }
                  disabled={!canManage}
                />
              </Field>

              <Field label="Secondary CTA Label">
                <Input
                  value={secondaryCta.label || "Suggest a Guest"}
                  onChange={(e) =>
                    patchHero({
                      secondaryCta: { ...secondaryCta, label: e.target.value },
                    })
                  }
                  disabled={!canManage}
                />
              </Field>

              <Field label="Secondary CTA Link">
                <Input
                  value={secondaryCta.href || "/contact-us"}
                  onChange={(e) =>
                    patchHero({
                      secondaryCta: { ...secondaryCta, href: e.target.value },
                    })
                  }
                  disabled={!canManage}
                />
              </Field>

              {/* Social Proof Enrolled Label */}
              <Field label="Social Proof Label" className="sm:col-span-2">
                <Input
                  value={str(enrolled, "label") || "144,000+ Listeners & Learners"}
                  onChange={(e) =>
                    patchHero({
                      enrolled: {
                        ...enrolled,
                        label: e.target.value,
                        avatarMediaIds: avatarSlots.map((s) => s.id).filter(Boolean),
                        avatars: avatarSlots.map((s) => s.url).filter(Boolean),
                      },
                    })
                  }
                  disabled={!canManage}
                />
              </Field>

              {/* Trusted-By Avatars */}
              <div className="sm:col-span-2 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-800">
                    Trusted-by Learner Avatars
                  </span>
                  {canManage ? (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() =>
                        patchHero({
                          enrolled: {
                            ...enrolled,
                            label: str(enrolled, "label") || "144,000+ Listeners & Learners",
                            avatarMediaIds: [...avatarSlots.map((s) => s.id), ""],
                            avatars: [...avatarSlots.map((s) => s.url), ""],
                          },
                        })
                      }
                    >
                      <Plus className="size-3.5" /> Add avatar
                    </Button>
                  ) : null}
                </div>

                {avatarSlots.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                    No avatars yet — click Add avatar and upload from the media library.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {avatarSlots.map((slot, index) => (
                      <div
                        key={`${slot.id || slot.url}-${index}`}
                        className="rounded-xl border border-slate-200 p-3 bg-white"
                      >
                        <MediaPickerField
                          label={`Avatar ${index + 1}`}
                          value={
                            slot.id || slot.url ? { id: slot.id, url: slot.url } : null
                          }
                          onChange={(asset) => {
                            const next = [...avatarSlots];
                            if (!asset) next.splice(index, 1);
                            else next[index] = { id: asset.id, url: asset.url };
                            patchHero({
                              enrolled: {
                                ...enrolled,
                                label:
                                  str(enrolled, "label") ||
                                  "144,000+ Listeners & Learners",
                                avatarMediaIds: next
                                  .map((s) => s.id)
                                  .filter(Boolean),
                                avatars: next
                                  .map((s) => s.url)
                                  .filter(Boolean),
                              },
                            });
                          }}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Feature Bullets */}
              <FeatureListEditor
                label="Hero Feature Highlights"
                value={features}
                onChange={(next) => patchHero({ features: next })}
                disabled={!canManage}
              />

              {/* Hero Stats */}
              <div className="sm:col-span-2 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-800">
                    Hero Stats Cards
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
                              id: nextUniqueId("stat"),
                              value: "",
                              label: "",
                              icon: "lucide:mic",
                              tone: "blue",
                            },
                          ],
                        })
                      }
                    >
                      <Plus className="size-3.5" /> Add stat
                    </Button>
                  ) : null}
                </div>

                {stats.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                    No stats configured yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {stats.map((stat, index) => (
                      <div
                        key={String(stat.id ?? index)}
                        className="rounded-xl border border-slate-200 p-4 bg-white"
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
                          <Field label="Value (e.g. 500K+, 50+)">
                            <Input
                              value={typeof stat.value === "string" ? stat.value : ""}
                              disabled={!canManage}
                              onChange={(e) => {
                                const next = [...stats];
                                next[index] = { ...stat, value: e.target.value };
                                patchHero({ stats: next });
                              }}
                            />
                          </Field>

                          <Field label="Label (e.g. Episodes Released)">
                            <Input
                              value={typeof stat.label === "string" ? stat.label : ""}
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
                                  : "lucide:mic"
                              }
                              disabled={!canManage}
                              onChange={(icon) => {
                                const next = [...stats];
                                next[index] = {
                                  ...stat,
                                  icon: icon || "lucide:mic",
                                };
                                patchHero({ stats: next });
                              }}
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <ToneColorPicker
                              label="Tone / color"
                              value={
                                typeof stat.tone === "string"
                                  ? stat.tone
                                  : "blue"
                              }
                              onChange={(tone) => {
                                const next = [...stats];
                                next[index] = { ...stat, tone };
                                patchHero({ stats: next });
                              }}
                              disabled={!canManage}
                              swatches={HERO_STAT_TONE_SWATCHES}
                              allowCustom
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Hero Image */}
              <div className="sm:col-span-2">
                <MediaPickerField
                  label="Hero graphics / image"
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
                  onChange={(asset: AdminMediaAsset | null) =>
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
            <div className="flex justify-end">
              <Button type="button" onClick={handleSave} disabled={saving}>
                {saving ? "Saving…" : "Save Hero"}
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}

      {tab === "explorer" ? (
        <div className="space-y-6">
          <Card>
            <h3 className="font-heading text-base font-bold text-slate-900 mb-4">
              Explorer Section Copy
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Eyebrow / Subheading">
                <Input
                  value={str(explorer, "eyebrow") || str(explorer, "badge")}
                  onChange={(e) =>
                    patchExplorer({
                      eyebrow: e.target.value,
                      badge: e.target.value,
                    })
                  }
                  disabled={!canManage}
                  placeholder="e.g. Listen & Learn"
                />
              </Field>

              <Field label="Search Placeholder">
                <Input
                  value={str(explorer, "searchPlaceholder")}
                  onChange={(e) =>
                    patchExplorer({ searchPlaceholder: e.target.value })
                  }
                  disabled={!canManage}
                  placeholder="e.g. Search episodes by topic, speaker, or keyword…"
                />
              </Field>

              <Field label="Heading" className="sm:col-span-2">
                <Input
                  value={str(explorer, "heading")}
                  onChange={(e) => patchExplorer({ heading: e.target.value })}
                  placeholder="e.g. Explore All Episodes"
                  disabled={!canManage}
                />
              </Field>

              <Field label="Description" className="sm:col-span-2">
                <Textarea
                  value={str(explorer, "description")}
                  onChange={(e) =>
                    patchExplorer({ description: e.target.value })
                  }
                  placeholder="Filter episodes by topic to listen to practical leadership insights and technical discussions."
                  disabled={!canManage}
                  rows={3}
                />
              </Field>

              <Field label="Grid Label" className="sm:col-span-2">
                <Input
                  value={str(explorer, "gridLabel") || "Podcast Episodes"}
                  onChange={(e) => patchExplorer({ gridLabel: e.target.value })}
                  disabled={!canManage}
                />
              </Field>
            </div>
          </Card>

          {canManage ? (
            <div className="flex justify-end">
              <Button type="button" onClick={handleSave} disabled={saving}>
                {saving ? "Saving…" : "Save Explorer"}
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}

      {tab === "cta" ? (
        <div className="space-y-6">
          <Card>
            <h3 className="font-heading text-base font-bold text-slate-900 mb-4">
              Counselling & Speaker CTA Banner
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Eyebrow">
                <Input
                  value={str(cta, "eyebrow") || str(cta, "badge")}
                  onChange={(e) =>
                    patchCta({ eyebrow: e.target.value, badge: e.target.value })
                  }
                  placeholder="e.g. Have an inspiring story to share?"
                  disabled={!canManage}
                />
              </Field>

              <Field label="CTA Button Label">
                <Input
                  value={str(cta, "ctaLabel") || str(cta, "buttonText") || "Connect With Us"}
                  onChange={(e) =>
                    patchCta({
                      ctaLabel: e.target.value,
                      buttonText: e.target.value,
                    })
                  }
                  disabled={!canManage}
                />
              </Field>

              <Field label="Heading" className="sm:col-span-2">
                <Input
                  value={str(cta, "heading")}
                  onChange={(e) => patchCta({ heading: e.target.value })}
                  placeholder="e.g. Be a Featured Speaker on Empiric Podcasts"
                  disabled={!canManage}
                />
              </Field>

              <Field label="CTA Link" className="sm:col-span-2">
                <Input
                  value={str(cta, "ctaHref") || str(cta, "buttonHref") || "/contact-us"}
                  onChange={(e) =>
                    patchCta({
                      ctaHref: e.target.value,
                      buttonHref: e.target.value,
                    })
                  }
                  disabled={!canManage}
                />
              </Field>

              <div className="sm:col-span-2">
                <MediaPickerField
                  label="CTA Banner Graphic / Image"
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
                  onChange={(asset: AdminMediaAsset | null) =>
                    patchCta({
                      imageMediaId: asset?.id ?? null,
                      image: asset?.url ?? "",
                      imageAlt:
                        asset?.altText ??
                        asset?.alt ??
                        str(cta, "imageAlt"),
                    })
                  }
                />
              </div>
            </div>
          </Card>

          {canManage ? (
            <div className="flex justify-end">
              <Button type="button" onClick={handleSave} disabled={saving}>
                {saving ? "Saving…" : "Save CTA"}
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}

      {tab === "coming-soon" ? (
        <div className="space-y-6">
          <ComingSoonSettingsCard
            value={comingSoon}
            onChange={(next) => patchComingSoon(next)}
            onSave={handleSave}
            saving={saving}
            disabled={!canManage}
            hint="When enabled, /podcasts displays a coming soon placeholder instead of the standard explorer."
          />
        </div>
      ) : null}

      {tab === "seo" ? (
        <div className="space-y-6">
          <SeoPanel entityType="PodcastsPage" entityId={page.id} />
        </div>
      ) : null}
    </div>
  );
}
