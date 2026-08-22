"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import {
  adminMeetups,
  type AdminMeetupsPage,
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
import MeetupsEventsEditor from "@/components/admin/MeetupsEventsEditor";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { bustCmsCache } from "@/lib/cms-revalidate";

type TabKey =
  | "hero"
  | "why"
  | "meetups"
  | "upcoming"
  | "highlights"
  | "cta"
  | "coming-soon"
  | "seo";

const TABS: { key: TabKey; label: string }[] = [
  { key: "hero", label: "Hero" },
  { key: "why", label: "Why boxes" },
  { key: "meetups", label: "Meetup events" },
  { key: "upcoming", label: "Upcoming headings" },
  { key: "highlights", label: "Highlights headings" },
  { key: "cta", label: "CTA" },
  { key: "coming-soon", label: "Coming soon" },
  { key: "seo", label: "SEO" },
];

let idSeq = 0;
function nextUniqueId(prefix: string): string {
  idSeq += 1;
  return `${prefix}-${idSeq}`;
}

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

type WhyItem = { id: string; title: string; description: string; icon: string };

/**
 * Meetups page CMS — everything for /resources/meetups on one screen
 * (hero, why, meetup events + popup fields, section copy, CTA, SEO).
 */
export default function MeetupsPageSettings() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";

  const [tab, setTab] = useState<TabKey>("meetups");
  const [page, setPage] = useState<AdminMeetupsPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    adminMeetups
      .getPage()
      .then((p) => {
        if (!cancelled) setPage(p);
      })
      .catch(
        (err) =>
          !cancelled &&
          toast.error(errorMessage(err, "Could not load meetups settings.")),
      )
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function patchHero(patch: Record<string, unknown>) {
    setPage((prev) =>
      prev
        ? { ...prev, heroJson: { ...asObj(prev.heroJson), ...patch } }
        : prev,
    );
  }
  function patchWhy(patch: Record<string, unknown>) {
    setPage((prev) =>
      prev ? { ...prev, whyJson: { ...asObj(prev.whyJson), ...patch } } : prev,
    );
  }
  function patchUpcoming(patch: Record<string, unknown>) {
    setPage((prev) =>
      prev
        ? {
            ...prev,
            upcomingSectionJson: {
              ...asObj(prev.upcomingSectionJson),
              ...patch,
            },
          }
        : prev,
    );
  }
  function patchHighlights(patch: Record<string, unknown>) {
    setPage((prev) =>
      prev
        ? {
            ...prev,
            highlightsSectionJson: {
              ...asObj(prev.highlightsSectionJson),
              ...patch,
            },
          }
        : prev,
    );
  }
  function patchCta(patch: Record<string, unknown>) {
    setPage((prev) =>
      prev ? { ...prev, ctaJson: { ...asObj(prev.ctaJson), ...patch } } : prev,
    );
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
      const updated = await adminMeetups.updatePage({
        heroJson: page.heroJson ?? {},
        whyJson: page.whyJson ?? {},
        upcomingSectionJson: page.upcomingSectionJson ?? {},
        highlightsSectionJson: page.highlightsSectionJson ?? {},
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

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  if (!page) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <p className="text-sm font-semibold text-slate-800">
          Could not load meetups page settings.
        </p>
        <p className="mt-2 text-sm text-slate-500">
          The backend{" "}
          <code className="rounded bg-slate-100 px-1">
            /resources/meetups/page
          </code>{" "}
          endpoint failed. Restart the backend so it picks up the MeetupsPage
          CMS, then refresh.
        </p>
        <Button
          className="mt-4"
          variant="secondary"
          onClick={() => window.location.reload()}
        >
          Retry
        </Button>
      </div>
    );
  }

  const hero = asObj(page.heroJson);
  const why = asObj(page.whyJson);
  const upcoming = asObj(page.upcomingSectionJson);
  const highlights = asObj(page.highlightsSectionJson);
  const cta = asObj(page.ctaJson);
  const comingSoon = asObj(page.comingSoonJson);
  const enrolled = asObj(hero.enrolled);
  const primaryCta = ctaObj(hero, "primaryCta");
  const secondaryCta = ctaObj(hero, "secondaryCta");
  const avatarIds = Array.isArray(enrolled.avatarMediaIds)
    ? (enrolled.avatarMediaIds as string[]).filter(
        (id) => typeof id === "string",
      )
    : [];
  const avatarUrls = Array.isArray(enrolled.avatars)
    ? (enrolled.avatars as string[]).filter((u) => typeof u === "string")
    : [];
  const avatarSlots: { id: string; url: string }[] =
    avatarIds.length > 0
      ? avatarIds.map((id, i) => ({ id, url: avatarUrls[i] ?? "" }))
      : avatarUrls.map((url) => ({ id: "", url }));
  const stats = Array.isArray(hero.stats)
    ? (hero.stats as Record<string, unknown>[]).filter(
        (s) => s && typeof s === "object",
      )
    : [];
  const whyItems: WhyItem[] = Array.isArray(why.items)
    ? (why.items as Record<string, unknown>[])
        .filter((i) => i && typeof i === "object")
        .slice(0, 8)
        .map((i, idx) => ({
          id: typeof i.id === "string" ? i.id : `why-${idx}`,
          title: typeof i.title === "string" ? i.title : "",
          description: typeof i.description === "string" ? i.description : "",
          icon: typeof i.icon === "string" ? i.icon : "lucide:sparkles",
        }))
    : [];

  return (
    <div>
      <PageHeader
        title="Meetups — Page Settings"
        description="Single CMS for /resources/meetups — hero, why boxes, meetup events (cards + popup), section copy, CTA, webinars, and SEO."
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
                  onChange={(e) =>
                    patchHero({
                      primaryCta: { ...primaryCta, label: e.target.value },
                    })
                  }
                  disabled={!canManage}
                />
              </Field>
              <Field label="Primary CTA link">
                <Input
                  value={primaryCta.href}
                  onChange={(e) =>
                    patchHero({
                      primaryCta: { ...primaryCta, href: e.target.value },
                    })
                  }
                  disabled={!canManage}
                />
              </Field>
              <Field label="Secondary CTA label">
                <Input
                  value={secondaryCta.label}
                  onChange={(e) =>
                    patchHero({
                      secondaryCta: { ...secondaryCta, label: e.target.value },
                    })
                  }
                  disabled={!canManage}
                />
              </Field>
              <Field label="Secondary CTA link">
                <Input
                  value={secondaryCta.href}
                  onChange={(e) =>
                    patchHero({
                      secondaryCta: { ...secondaryCta, href: e.target.value },
                    })
                  }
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
                        avatarMediaIds: avatarSlots
                          .map((s) => s.id)
                          .filter(Boolean),
                        avatars: avatarSlots.map((s) => s.url).filter(Boolean),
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
                      onClick={() =>
                        patchHero({
                          enrolled: {
                            ...enrolled,
                            label: str(enrolled, "label"),
                            avatarMediaIds: [
                              ...avatarSlots.map((s) => s.id),
                              "",
                            ],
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
                    No avatars yet — click Add avatar and upload from the media
                    library.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {avatarSlots.map((slot, index) => (
                      <div
                        key={`${slot.id || slot.url}-${index}`}
                        className="rounded-xl border border-slate-200 p-3"
                      >
                        <MediaPickerField
                          label={`Avatar ${index + 1}`}
                          value={
                            slot.id || slot.url
                              ? { id: slot.id, url: slot.url }
                              : null
                          }
                          onChange={(asset: AdminMediaAsset | null) => {
                            const next = [...avatarSlots];
                            if (!asset) next.splice(index, 1);
                            else next[index] = { id: asset.id, url: asset.url };
                            patchHero({
                              enrolled: {
                                ...enrolled,
                                label: str(enrolled, "label"),
                                avatarMediaIds: next
                                  .map((s) => s.id)
                                  .filter(Boolean),
                                avatars: next.map((s) => s.url).filter(Boolean),
                              },
                            });
                          }}
                        />
                      </div>
                    ))}
                  </div>
                )}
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
                              icon: "lucide:users",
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
                              : "lucide:users"
                          }
                          disabled={!canManage}
                          onChange={(icon) => {
                            const next = [...stats];
                            next[index] = {
                              ...stat,
                              icon: icon || "lucide:users",
                            };
                            patchHero({ stats: next });
                          }}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <ToneColorPicker
                          label="Tone / color"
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

      {tab === "why" ? (
        <div className="space-y-6">
          <Card>
            <p className="mb-4 text-sm text-slate-500">
              Up to 8 boxes in a responsive 4-column grid on the public page.
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Eyebrow">
                <Input
                  value={str(why, "eyebrow")}
                  onChange={(e) => patchWhy({ eyebrow: e.target.value })}
                  disabled={!canManage}
                />
              </Field>
              <Field label="Heading" className="sm:col-span-2">
                <Input
                  value={str(why, "heading")}
                  onChange={(e) => patchWhy({ heading: e.target.value })}
                  disabled={!canManage}
                />
              </Field>
              <Field label="Description" className="sm:col-span-2">
                <Textarea
                  value={str(why, "subtext")}
                  onChange={(e) => patchWhy({ subtext: e.target.value })}
                  disabled={!canManage}
                />
              </Field>
            </div>
            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-800">
                  Boxes ({whyItems.length}/8)
                </span>
                {canManage && whyItems.length < 8 ? (
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() =>
                      patchWhy({
                        items: [
                          ...whyItems,
                          {
                            id: nextUniqueId("why"),
                            title: "",
                            description: "",
                            icon: "lucide:sparkles",
                          },
                        ],
                      })
                    }
                  >
                    <Plus className="size-3.5" /> Add box
                  </Button>
                ) : null}
              </div>
              {whyItems.map((item, index) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                      Box {index + 1}
                    </span>
                    {canManage ? (
                      <button
                        type="button"
                        className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                        onClick={() =>
                          patchWhy({
                            items: whyItems.filter((_, i) => i !== index),
                          })
                        }
                      >
                        Remove
                      </button>
                    ) : null}
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field label="Title" className="sm:col-span-2">
                      <Input
                        value={item.title}
                        disabled={!canManage}
                        onChange={(e) => {
                          const next = [...whyItems];
                          next[index] = { ...item, title: e.target.value };
                          patchWhy({ items: next });
                        }}
                      />
                    </Field>
                    <Field label="Description" className="sm:col-span-2">
                      <Textarea
                        value={item.description}
                        disabled={!canManage}
                        onChange={(e) => {
                          const next = [...whyItems];
                          next[index] = {
                            ...item,
                            description: e.target.value,
                          };
                          patchWhy({ items: next });
                        }}
                      />
                    </Field>
                    <div className="sm:col-span-2">
                      <IconPickerField
                        label="Icon"
                        value={item.icon}
                        disabled={!canManage}
                        onChange={(icon) => {
                          const next = [...whyItems];
                          next[index] = {
                            ...item,
                            icon: icon || "lucide:sparkles",
                          };
                          patchWhy({ items: next });
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
          {canManage ? (
            <Button loading={saving} onClick={handleSave}>
              Save why boxes
            </Button>
          ) : null}
        </div>
      ) : null}

      {tab === "meetups" ? <MeetupsEventsEditor canManage={canManage} /> : null}

      {tab === "upcoming" ? (
        <div className="space-y-6">
          <Card>
            <p className="mb-4 text-sm text-slate-500">
              Section headings only. Event cards come from{" "}
              <span className="font-semibold text-slate-700">
                Meetup events
              </span>{" "}
              with a{" "}
              <span className="font-semibold text-slate-700">future date</span>.
            </p>
            <div className="grid grid-cols-1 gap-4">
              <Field label="Eyebrow">
                <Input
                  value={str(upcoming, "eyebrow")}
                  onChange={(e) => patchUpcoming({ eyebrow: e.target.value })}
                  disabled={!canManage}
                />
              </Field>
              <Field label="Heading">
                <Input
                  value={str(upcoming, "heading")}
                  onChange={(e) => patchUpcoming({ heading: e.target.value })}
                  disabled={!canManage}
                />
              </Field>
              <Field label="Subtext">
                <Textarea
                  value={str(upcoming, "subtext")}
                  onChange={(e) => patchUpcoming({ subtext: e.target.value })}
                  disabled={!canManage}
                />
              </Field>
            </div>
          </Card>
          {canManage ? (
            <Button loading={saving} onClick={handleSave}>
              Save upcoming section
            </Button>
          ) : null}
        </div>
      ) : null}

      {tab === "highlights" ? (
        <div className="space-y-6">
          <Card>
            <p className="mb-4 text-sm text-slate-500">
              Section headings only. Highlight cards (takeaways, icon, color,
              attendees) come from{" "}
              <span className="font-semibold text-slate-700">
                Meetup events
              </span>{" "}
              with a{" "}
              <span className="font-semibold text-slate-700">past date</span> —
              edit those under Meetup events.
            </p>
            <div className="grid grid-cols-1 gap-4">
              <Field label="Eyebrow">
                <Input
                  value={str(highlights, "eyebrow")}
                  onChange={(e) => patchHighlights({ eyebrow: e.target.value })}
                  disabled={!canManage}
                />
              </Field>
              <Field label="Heading">
                <Input
                  value={str(highlights, "heading")}
                  onChange={(e) => patchHighlights({ heading: e.target.value })}
                  disabled={!canManage}
                />
              </Field>
              <Field label="Subtext">
                <Textarea
                  value={str(highlights, "subtext")}
                  onChange={(e) => patchHighlights({ subtext: e.target.value })}
                  disabled={!canManage}
                />
              </Field>
            </div>
          </Card>
          {canManage ? (
            <Button loading={saving} onClick={handleSave}>
              Save highlights section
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
          hint="When enabled, /resources/meetups shows this coming-soon copy instead of the meetup listing."
        />
      ) : null}

      {tab === "seo" ? (
        <SeoPanel entityType="MeetupsPage" entityId={page.id} />
      ) : null}
    </div>
  );
}
