"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  adminPlacements,
  type AdminPlacementsPage,
  type AdminPlacementPartner,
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

type TabKey =
  | "hero"
  | "why"
  | "stories"
  | "partners"
  | "cta"
  | "coming-soon"
  | "seo";

const TABS: { key: TabKey; label: string }[] = [
  { key: "hero", label: "Hero" },
  { key: "why", label: "Why boxes" },
  { key: "stories", label: "Success stories" },
  { key: "partners", label: "Partners" },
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

let idSeq = 0;
function nextUniqueId(prefix: string): string {
  idSeq += 1;
  return `${prefix}-${idSeq}`;
}

type WhyItem = { id: string; title: string; description: string; icon: string };

type StoryItem = {
  id: string;
  name: string;
  roleTitle: string;
  company: string;
  packageLabel: string;
  transitionLabel: string;
  quote: string;
  linkedinHref: string;
  photoMediaId: string | null;
  photoUrl: string;
};

/**
 * Placements page CMS — everything for /resources/placements in one settings page
 * (hero, why boxes, success-story testimonials, partners, CTA, webinars, SEO).
 */
export default function PlacementsPageSettings() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";

  const [tab, setTab] = useState<TabKey>("hero");
  const [page, setPage] = useState<AdminPlacementsPage | null>(null);
  const [partners, setPartners] = useState<AdminPlacementPartner[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [partnerForm, setPartnerForm] = useState({
    name: "",
    logoMediaId: "",
    logoUrl: "",
    order: "0",
  });
  const [savingPartner, setSavingPartner] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([adminPlacements.getPage(), adminPlacements.listPartners()])
      .then(([p, partnersList]) => {
        if (cancelled) return;
        setPage(p);
        setPartners(partnersList);
      })
      .catch(
        (err) =>
          !cancelled &&
          toast.error(errorMessage(err, "Could not load placements settings.")),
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
  function patchStories(patch: Record<string, unknown>) {
    setPage((prev) =>
      prev
        ? {
            ...prev,
            storiesSectionJson: { ...asObj(prev.storiesSectionJson), ...patch },
          }
        : prev,
    );
  }
  function patchPartnersSection(patch: Record<string, unknown>) {
    setPage((prev) =>
      prev
        ? {
            ...prev,
            partnersSectionJson: {
              ...asObj(prev.partnersSectionJson),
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
      const updated = await adminPlacements.updatePage({
        heroJson: page.heroJson ?? {},
        whyJson: page.whyJson ?? {},
        storiesSectionJson: page.storiesSectionJson ?? {},
        partnersSectionJson: page.partnersSectionJson ?? {},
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

  async function handleAddPartner(e: React.FormEvent) {
    e.preventDefault();
    if (!partnerForm.name) return;
    setSavingPartner(true);
    try {
      const created = await adminPlacements.createPartner({
        name: partnerForm.name,
        logoMediaId: partnerForm.logoMediaId || null,
        order: Number(partnerForm.order) || 0,
      });
      setPartners((prev) => [
        ...prev,
        { ...created, logoUrl: partnerForm.logoUrl || created.logoUrl },
      ]);
      setPartnerForm({ name: "", logoMediaId: "", logoUrl: "", order: "0" });
      bustCmsCache();
      toast.success("Partner added.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSavingPartner(false);
    }
  }

  async function handleDeletePartner(id: string) {
    if (!confirm("Remove this partner logo?")) return;
    try {
      await adminPlacements.deletePartner(id);
      setPartners((prev) => prev.filter((p) => p.id !== id));
      bustCmsCache();
      toast.success("Partner removed.");
    } catch (err) {
      toast.error(errorMessage(err));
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
  const why = asObj(page.whyJson);
  const stories = asObj(page.storiesSectionJson);
  const partnersSection = asObj(page.partnersSectionJson);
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
  /** Keep media-id slots and URL-only legacy avatars editable in the picker. */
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
        .slice(0, 6)
        .map((i, idx) => ({
          id: typeof i.id === "string" ? i.id : `why-${idx}`,
          title: typeof i.title === "string" ? i.title : "",
          description: typeof i.description === "string" ? i.description : "",
          icon: typeof i.icon === "string" ? i.icon : "lucide:sparkles",
        }))
    : [];
  const storyItems: StoryItem[] = Array.isArray(stories.items)
    ? (stories.items as Record<string, unknown>[])
        .filter((i) => i && typeof i === "object")
        .map((i, idx) => ({
          id: typeof i.id === "string" ? i.id : `story-${idx}`,
          name: typeof i.name === "string" ? i.name : "",
          roleTitle:
            typeof i.roleTitle === "string"
              ? i.roleTitle
              : typeof i.role === "string"
                ? i.role
                : "",
          company: typeof i.company === "string" ? i.company : "",
          packageLabel:
            typeof i.packageLabel === "string" ? i.packageLabel : "",
          transitionLabel:
            typeof i.transitionLabel === "string" ? i.transitionLabel : "",
          quote: typeof i.quote === "string" ? i.quote : "",
          linkedinHref:
            typeof i.linkedinHref === "string" ? i.linkedinHref : "",
          photoMediaId:
            typeof i.photoMediaId === "string" ? i.photoMediaId : null,
          photoUrl:
            typeof i.photoUrl === "string"
              ? i.photoUrl
              : typeof i.avatar === "string"
                ? i.avatar
                : "",
        }))
    : [];

  return (
    <div>
      <PageHeader
        title="Placements — Page Settings"
        description="Single CMS for /resources/placements — hero, why boxes, success-story testimonials, partner logos, CTA, and SEO."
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
                            if (!asset) {
                              next.splice(index, 1);
                            } else {
                              next[index] = { id: asset.id, url: asset.url };
                            }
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
              Up to 6 boxes in a responsive 3-column grid on the public page.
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
                  Boxes ({whyItems.length}/6)
                </span>
                {canManage && whyItems.length < 6 ? (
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

      {tab === "stories" ? (
        <div className="space-y-6">
          <Card>
            <p className="mb-4 text-sm text-slate-500">
              Testimonials on the placements page — not a separate URL. Add
              avatar photos via the media picker.
            </p>
            <div className="grid grid-cols-1 gap-4">
              <Field label="Eyebrow">
                <Input
                  value={str(stories, "eyebrow")}
                  onChange={(e) => patchStories({ eyebrow: e.target.value })}
                  disabled={!canManage}
                />
              </Field>
              <Field label="Heading">
                <Input
                  value={str(stories, "heading")}
                  onChange={(e) => patchStories({ heading: e.target.value })}
                  disabled={!canManage}
                />
              </Field>
              <Field label="Description">
                <Textarea
                  value={str(stories, "description")}
                  onChange={(e) =>
                    patchStories({ description: e.target.value })
                  }
                  disabled={!canManage}
                />
              </Field>
            </div>

            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-800">
                  Testimonials ({storyItems.length})
                </span>
                {canManage ? (
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() =>
                      patchStories({
                        items: [
                          ...storyItems,
                          {
                            id: nextUniqueId("story"),
                            name: "",
                            roleTitle: "",
                            company: "",
                            packageLabel: "",
                            transitionLabel: "",
                            quote: "",
                            linkedinHref: "https://www.linkedin.com/",
                            photoMediaId: null,
                            photoUrl: "",
                          },
                        ],
                      })
                    }
                  >
                    <Plus className="size-3.5" /> Add story
                  </Button>
                ) : null}
              </div>

              {storyItems.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                  No success stories yet — add a testimonial above.
                </p>
              ) : null}

              {storyItems.map((item, index) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                      Story {index + 1}
                    </span>
                    {canManage ? (
                      <button
                        type="button"
                        className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                        onClick={() =>
                          patchStories({
                            items: storyItems.filter((_, i) => i !== index),
                          })
                        }
                      >
                        Remove
                      </button>
                    ) : null}
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field label="Name">
                      <Input
                        value={item.name}
                        disabled={!canManage}
                        onChange={(e) => {
                          const next = [...storyItems];
                          next[index] = { ...item, name: e.target.value };
                          patchStories({ items: next });
                        }}
                      />
                    </Field>
                    <Field label="Role">
                      <Input
                        value={item.roleTitle}
                        disabled={!canManage}
                        onChange={(e) => {
                          const next = [...storyItems];
                          next[index] = { ...item, roleTitle: e.target.value };
                          patchStories({ items: next });
                        }}
                      />
                    </Field>
                    <Field label="Company">
                      <Input
                        value={item.company}
                        disabled={!canManage}
                        onChange={(e) => {
                          const next = [...storyItems];
                          next[index] = { ...item, company: e.target.value };
                          patchStories({ items: next });
                        }}
                      />
                    </Field>
                    <Field label="Package label">
                      <Input
                        value={item.packageLabel}
                        disabled={!canManage}
                        placeholder="e.g. ₹18 LPA"
                        onChange={(e) => {
                          const next = [...storyItems];
                          next[index] = {
                            ...item,
                            packageLabel: e.target.value,
                          };
                          patchStories({ items: next });
                        }}
                      />
                    </Field>
                    <Field label="Transition label">
                      <Input
                        value={item.transitionLabel}
                        disabled={!canManage}
                        placeholder="e.g. BA → Scrum Master"
                        onChange={(e) => {
                          const next = [...storyItems];
                          next[index] = {
                            ...item,
                            transitionLabel: e.target.value,
                          };
                          patchStories({ items: next });
                        }}
                      />
                    </Field>
                    <Field label="LinkedIn URL">
                      <Input
                        value={item.linkedinHref}
                        disabled={!canManage}
                        placeholder="https://www.linkedin.com/in/..."
                        onChange={(e) => {
                          const next = [...storyItems];
                          next[index] = {
                            ...item,
                            linkedinHref: e.target.value,
                          };
                          patchStories({ items: next });
                        }}
                      />
                    </Field>
                    <Field label="Quote" className="sm:col-span-2">
                      <Textarea
                        value={item.quote}
                        disabled={!canManage}
                        onChange={(e) => {
                          const next = [...storyItems];
                          next[index] = { ...item, quote: e.target.value };
                          patchStories({ items: next });
                        }}
                      />
                    </Field>
                    <div className="sm:col-span-2">
                      <MediaPickerField
                        label="Avatar photo"
                        value={
                          item.photoMediaId || item.photoUrl
                            ? {
                                id: item.photoMediaId ?? "",
                                url: item.photoUrl,
                              }
                            : null
                        }
                        onChange={(asset: AdminMediaAsset | null) => {
                          const next = [...storyItems];
                          next[index] = {
                            ...item,
                            photoMediaId: asset?.id ?? null,
                            photoUrl: asset?.url ?? "",
                          };
                          patchStories({ items: next });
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
              Save success stories
            </Button>
          ) : null}
        </div>
      ) : null}

      {tab === "partners" ? (
        <div className="space-y-6">
          <Card>
            <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Eyebrow">
                <Input
                  value={str(partnersSection, "eyebrow")}
                  onChange={(e) =>
                    patchPartnersSection({ eyebrow: e.target.value })
                  }
                  disabled={!canManage}
                />
              </Field>
              <Field label="Heading">
                <Input
                  value={str(partnersSection, "heading")}
                  onChange={(e) =>
                    patchPartnersSection({ heading: e.target.value })
                  }
                  disabled={!canManage}
                />
              </Field>
            </div>
            {canManage ? (
              <Button loading={saving} onClick={handleSave} className="mb-6">
                Save partners headings
              </Button>
            ) : null}

            <h3 className="mb-3 font-heading text-base font-bold text-slate-900">
              Partner logos
            </h3>
            {canManage ? (
              <form
                onSubmit={handleAddPartner}
                className="mb-6 space-y-3 rounded-xl border border-slate-200 p-4"
              >
                <Field label="Company name" required>
                  <Input
                    value={partnerForm.name}
                    onChange={(e) =>
                      setPartnerForm((p) => ({ ...p, name: e.target.value }))
                    }
                  />
                </Field>
                <Field label="Order">
                  <Input
                    type="number"
                    value={partnerForm.order}
                    onChange={(e) =>
                      setPartnerForm((p) => ({ ...p, order: e.target.value }))
                    }
                  />
                </Field>
                <MediaPickerField
                  label="Logo"
                  value={
                    partnerForm.logoMediaId
                      ? {
                          id: partnerForm.logoMediaId,
                          url: partnerForm.logoUrl,
                        }
                      : null
                  }
                  onChange={(asset: AdminMediaAsset | null) =>
                    setPartnerForm((p) => ({
                      ...p,
                      logoMediaId: asset?.id ?? "",
                      logoUrl: asset?.url ?? "",
                    }))
                  }
                />
                <Button type="submit" loading={savingPartner}>
                  Add partner
                </Button>
              </form>
            ) : null}

            <ul className="divide-y divide-slate-100">
              {partners.map((p) => (
                <li key={p.id} className="flex items-center gap-3 py-3">
                  {p.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.logoUrl}
                      alt=""
                      className="h-10 w-24 object-contain"
                    />
                  ) : (
                    <span className="inline-flex h-10 w-24 items-center justify-center rounded bg-slate-100 text-xs text-slate-400">
                      No logo
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900">
                      {p.name}
                    </p>
                    <p className="text-xs text-slate-400">order {p.order}</p>
                  </div>
                  {canManage ? (
                    <button
                      type="button"
                      className="cursor-pointer rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                      onClick={() => handleDeletePartner(p.id)}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          </Card>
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
          hint="When enabled, /resources/placements shows this coming-soon copy instead of the placements listing."
        />
      ) : null}

      {tab === "seo" ? (
        <SeoPanel entityType="PlacementsPage" entityId={page.id} />
      ) : null}
    </div>
  );
}
