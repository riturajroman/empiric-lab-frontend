/**
 * Webinars listing + detail data — fully backend-driven
 * (WebinarsPage singleton + Webinar rows, split by `isRecorded`).
 * No marketing hardcodes: empty/minimal structural fallbacks only when the
 * API is down, matching the reference-books / meetups CMS pattern.
 */
import { getBackendJson, getBackendJsonList } from "@/lib/backend-content";
import { resolveHeroCtaHref } from "@/lib/contact-href";
import { isUpcomingWebinarStart, parseComingSoon } from "@/lib/resource-coming-soon";
import type { PublicSeoMeta } from "@/lib/seo";
import type {
  RecordedWebinar,
  WebinarDetailSectionKey,
  WebinarEvent,
  WebinarsListingData,
} from "@/types/webinars";
import { DEFAULT_WEBINAR_SECTION_ORDER } from "@/types/webinars";
import type { ResourcePageData } from "@/types/resource";
import type { PageHeroStat } from "@/types/page-hero";

type BackendPage = {
  id: string;
  heroJson?: Record<string, unknown> | null;
  whyJson?: Record<string, unknown> | null;
  upcomingSectionJson?: Record<string, unknown> | null;
  recordedSectionJson?: Record<string, unknown> | null;
  ctaJson?: Record<string, unknown> | null;
  comingSoonJson?: unknown;
  seo?: PublicSeoMeta | null;
};

type BackendWebinar = {
  id: string;
  slug: string;
  title: string;
  topic?: string | null;
  isRecorded?: boolean;
  isFree?: boolean;
  heroImageUrl?: string | null;
  dateLabel?: string;
  timeLabelResolved?: string;
  startsAt?: string | null;
  durationLabel?: string | null;
  ratingLabel?: string | null;
  youtubeVideoId?: string | null;
  headline?: string | null;
  description?: string | null;
  bodyHeading?: string | null;
  bodyHtml?: string | null;
  sectionOrder?: WebinarDetailSectionKey[] | null;
  speaker?: { name: string; role: string };
  facilitator?: { name: string; credentials: string; bio: string };
  whoShouldAttend?: { intro: string; items: string[] };
  whatYouGet?: string[];
  whyJoin?: { id: string; label: string; icon: string }[];
  agenda?: { time: string; title: string }[];
  programOutline?: { id: string; title: string; content: string }[];
  seo?: PublicSeoMeta | null;
};

function asObj(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function str(obj: Record<string, unknown>, key: string, fallback = ""): string {
  const v = obj[key];
  return typeof v === "string" && v ? v : fallback;
}

function breadcrumbsFor(title: string) {
  return [
    { id: "home", label: "Home", href: "/", isHome: true },
    { id: "resources", label: "Resources", href: "/resources" },
    { id: "webinars", label: "Webinars", href: "/resources/webinars" },
    { id: "current", label: title },
  ];
}

function normalizeSectionOrder(raw: unknown): WebinarDetailSectionKey[] {
  const allowed = new Set<WebinarDetailSectionKey>(DEFAULT_WEBINAR_SECTION_ORDER);
  const parsed = Array.isArray(raw)
    ? raw.filter((k): k is WebinarDetailSectionKey => typeof k === "string" && allowed.has(k as WebinarDetailSectionKey))
    : [];
  return [...parsed, ...DEFAULT_WEBINAR_SECTION_ORDER.filter((k) => !parsed.includes(k))];
}

function mapUpcoming(w: BackendWebinar): WebinarEvent {
  return {
    id: w.id,
    slug: w.slug,
    title: w.title,
    topic: w.topic ?? "",
    dateLabel: w.dateLabel ?? "",
    timeLabel: w.timeLabelResolved ?? "",
    durationLabel: w.durationLabel ?? "",
    startsAt: w.startsAt ?? "",
    speaker: { name: w.speaker?.name ?? "", role: w.speaker?.role ?? "" },
    image: w.heroImageUrl || "",
    isFree: w.isFree !== false,
    href: `/resources/webinars/${w.slug}`,
    description: w.description ?? "",
    headline: w.headline ?? "",
    bodyHeading: w.bodyHeading ?? "",
    bodyHtml: w.bodyHtml ?? "",
    sectionOrder: normalizeSectionOrder(w.sectionOrder),
    facilitator: {
      name: w.facilitator?.name ?? "",
      credentials: w.facilitator?.credentials ?? "",
      bio: w.facilitator?.bio ?? "",
    },
    whoShouldAttend: {
      intro: w.whoShouldAttend?.intro ?? "",
      items: w.whoShouldAttend?.items ?? [],
    },
    whatYouGet: w.whatYouGet ?? [],
    whyJoin: w.whyJoin ?? [],
    agenda: w.agenda ?? [],
    programOutline: w.programOutline ?? [],
    breadcrumbs: breadcrumbsFor(w.title),
    seo: w.seo ?? null,
  };
}

function mapRecorded(w: BackendWebinar): RecordedWebinar {
  return {
    id: w.id,
    slug: w.slug,
    title: w.title,
    topic: w.topic ?? "",
    speaker: { name: w.speaker?.name ?? "", role: w.speaker?.role ?? "" },
    rating: w.ratingLabel ?? "",
    durationLabel: w.durationLabel ?? "",
    image: w.heroImageUrl || "",
    isFree: w.isFree !== false,
    youtubeVideoId: w.youtubeVideoId ?? "",
  };
}

export async function getWebinarsPage(): Promise<BackendPage | null> {
  return getBackendJson<BackendPage>("/resources/webinars/page");
}

export async function getWebinarsHeroData(): Promise<ResourcePageData | null> {
  const page = await getWebinarsPage();
  if (!page) return null;

  const hero = asObj(page.heroJson);
  const enrolled = asObj(hero.enrolled);
  const avatars = Array.isArray(enrolled.avatars)
    ? (enrolled.avatars as string[]).filter((a) => typeof a === "string" && a)
    : [];
  const features = Array.isArray(hero.features)
    ? (hero.features as { id?: string; label?: string }[])
        .filter((f) => f && typeof f.label === "string")
        .map((f, i) => ({ id: f.id || `feature-${i}`, label: f.label as string }))
    : [];
  const stats = Array.isArray(hero.stats)
    ? (hero.stats as Record<string, unknown>[])
        .filter((s) => s && typeof s === "object")
        .map(
          (s, i): PageHeroStat => ({
            id: typeof s.id === "string" ? s.id : `stat-${i}`,
            value: typeof s.value === "string" ? s.value : "",
            label: typeof s.label === "string" ? s.label : "",
            icon: typeof s.icon === "string" ? s.icon : "lucide:user",
            tone: (["green", "amber", "pink", "blue"].includes(String(s.tone)) ? s.tone : "blue") as PageHeroStat["tone"],
          }),
        )
    : [];

  const primary = asObj(hero.primaryCta);
  const secondary = asObj(hero.secondaryCta);

  return {
    resource: {
      id: "webinars",
      slug: "webinars",
      label: "Webinars",
      description: str(hero, "subtext"),
    },
    breadcrumbs: [
      { id: "home", label: "Home", href: "/", isHome: true },
      { id: "resources", label: "Resources", href: "/resources" },
      { id: "current", label: "Webinars" },
    ],
    heading: str(hero, "heading"),
    subtext: str(hero, "subtext"),
    enrolled: {
      avatars,
      label: str(enrolled, "label"),
    },
    features,
    primaryCta: {
      label: str(primary, "label"),
      href: resolveHeroCtaHref(str(primary, "href"), str(primary, "label"), "#resources"),
    },
    secondaryCta: {
      label: str(secondary, "label"),
      href: resolveHeroCtaHref(str(secondary, "href"), str(secondary, "label"), "#resources"),
    },
    heroImage: str(hero, "heroImage"),
    heroImageAlt: str(hero, "heroImageAlt"),
    stats,
  };
}

async function getAllWebinars(): Promise<BackendWebinar[]> {
  const result = await getBackendJsonList<BackendWebinar>("/resources/webinars");
  return result?.items ?? [];
}

export async function getWebinarsListingData(): Promise<WebinarsListingData> {
  const [page, webinars] = await Promise.all([getWebinarsPage(), getAllWebinars()]);

  const why = asObj(page?.whyJson);
  const upcomingSection = asObj(page?.upcomingSectionJson);
  const recordedSection = asObj(page?.recordedSectionJson);
  const cta = asObj(page?.ctaJson);
  const comingSoon = parseComingSoon(page?.comingSoonJson);

  const whyReasons = Array.isArray(why.items)
    ? (why.items as Record<string, unknown>[])
        .filter((i) => i && typeof i.title === "string")
        .map((i, idx) => ({
          id: typeof i.id === "string" ? i.id : `why-${idx}`,
          title: i.title as string,
          description: typeof i.description === "string" ? i.description : "",
          icon: typeof i.icon === "string" ? i.icon : "lucide:sparkles",
        }))
    : [];

  const upcoming = comingSoon.enabled
    ? []
    : webinars.filter((w) => !w.isRecorded && isUpcomingWebinarStart(w.startsAt)).map(mapUpcoming);
  const recorded = comingSoon.enabled ? [] : webinars.filter((w) => w.isRecorded).map(mapRecorded);

  return {
    whyEyebrow: str(why, "eyebrow"),
    whyHeading: str(why, "heading"),
    whySubtext: str(why, "subtext"),
    whyReasons,
    upcomingEyebrow: str(upcomingSection, "eyebrow"),
    upcomingHeading: str(upcomingSection, "heading"),
    upcomingSubtext: str(upcomingSection, "subtext"),
    upcomingInitialCount:
      typeof upcomingSection.initialCount === "number" ? upcomingSection.initialCount : 3,
    upcoming,
    recordedEyebrow: str(recordedSection, "eyebrow"),
    recordedHeading: str(recordedSection, "heading"),
    recordedSubtext: str(recordedSection, "subtext"),
    recorded,
    relatedEyebrow: str(upcomingSection, "relatedEyebrow"),
    relatedHeading: str(upcomingSection, "relatedHeading", str(upcomingSection, "heading")),
    relatedSubtext: str(upcomingSection, "relatedSubtext", str(upcomingSection, "subtext")),
    cta: {
      eyebrow: str(cta, "eyebrow"),
      heading: str(cta, "heading"),
      ctaLabel: str(cta, "ctaLabel"),
      ctaHref: str(cta, "ctaHref"),
      image: str(cta, "image"),
      imageAlt: str(cta, "imageAlt"),
    },
    seo: page?.seo ?? null,
    comingSoon,
  };
}

export async function getUpcomingWebinarSlugs(): Promise<string[]> {
  const listing = await getWebinarsListingData();
  if (listing.comingSoon.enabled) return [];
  return listing.upcoming.map((w) => w.slug);
}

export async function getUpcomingWebinarBySlug(slug: string): Promise<WebinarEvent | null> {
  const listing = await getWebinarsListingData();
  if (listing.comingSoon.enabled) return null;
  const webinar = await getBackendJson<BackendWebinar>(`/resources/webinars/${slug}`);
  if (!webinar || webinar.isRecorded || !isUpcomingWebinarStart(webinar.startsAt)) return null;
  return mapUpcoming(webinar);
}

/** Other upcoming webinars for the detail-page carousel (excludes current). */
export async function getRelatedUpcomingWebinars(slug: string): Promise<WebinarEvent[]> {
  const listing = await getWebinarsListingData();
  if (listing.comingSoon.enabled) return [];
  return listing.upcoming.filter((w) => w.slug !== slug);
}
