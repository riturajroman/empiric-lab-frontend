/**
 * Meetups listing — fully backend-driven (MeetupsPage + Meetup rows).
 */
import { getBackendJson, getBackendJsonList } from "@/lib/backend-content";
import type { PublicSeoMeta } from "@/lib/seo";
import type { MeetupEvent, MeetupHighlight, MeetupsListingData } from "@/types/meetups";
import type { ResourcePageData } from "@/types/resource";
import type { PageHeroStat } from "@/types/page-hero";

type BackendPage = {
  id: string;
  heroJson?: Record<string, unknown> | null;
  whyJson?: Record<string, unknown> | null;
  upcomingSectionJson?: Record<string, unknown> | null;
  highlightsSectionJson?: Record<string, unknown> | null;
  ctaJson?: Record<string, unknown> | null;
  webinarsStripJson?: Record<string, unknown> | null;
  seo?: PublicSeoMeta | null;
};

type BackendMeetup = {
  id: string;
  slug: string;
  title: string;
  topic?: string | null;
  location?: string | null;
  city?: string | null;
  mode?: string | null;
  modeNormalized?: "online" | "offline" | "hybrid";
  scheduledAt?: string | null;
  dateLabel?: string;
  timeLabel?: string | null;
  timeLabelResolved?: string;
  durationLabel?: string | null;
  locationLabel?: string;
  heroImageUrl?: string | null;
  summary?: string | null;
  agenda?: string[];
  whatToExpect?: string[];
  takeaways?: string[];
  hostName?: string | null;
  hostRole?: string | null;
  seatsLabel?: string | null;
  attendeesLabel?: string | null;
  ratingLabel?: string | null;
  isFree?: boolean;
  isPast?: boolean;
  iconKey?: string | null;
  tone?: string | null;
};

function asObj(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function str(obj: Record<string, unknown>, key: string, fallback = ""): string {
  const v = obj[key];
  return typeof v === "string" && v ? v : fallback;
}

function normalizeMode(mode?: string | null): "online" | "offline" | "hybrid" {
  const raw = (mode || "offline").toLowerCase();
  if (raw.includes("online") || raw === "virtual") return "online";
  if (raw.includes("hybrid")) return "hybrid";
  return "offline";
}

export async function getMeetupsPage(): Promise<BackendPage | null> {
  return getBackendJson<BackendPage>("/resources/meetups/page");
}

export async function getMeetupsHeroData(): Promise<ResourcePageData | null> {
  const page = await getMeetupsPage();
  const hero = asObj(page?.heroJson);

  // Always return a hero shell so the public page never blanks if CMS is empty/down.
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
            tone: typeof s.tone === "string" ? s.tone : "blue",
          }),
        )
    : [];

  const primary = asObj(hero.primaryCta);
  const secondary = asObj(hero.secondaryCta);

  return {
    resource: {
      id: "meetups",
      slug: "meetups",
      label: "Meetups",
      description: str(hero, "subtext", "Community meetups for networking and practical knowledge exchange."),
    },
    breadcrumbs: [
      { id: "home", label: "Home", href: "/", isHome: true },
      { id: "resources", label: "Resources", href: "/resources" },
      { id: "current", label: "Meetups" },
    ],
    heading: str(hero, "heading", "Meetups to Learn, Connect, and Grow Together"),
    subtext: str(hero, "subtext", "Attend community meetups designed for networking and practical knowledge exchange."),
    enrolled: {
      avatars,
      label: str(enrolled, "label", "Community members joining monthly"),
    },
    features,
    primaryCta: {
      label: str(primary, "label", "See Upcoming Meetups"),
      href: str(primary, "href", "#upcoming-meetups"),
    },
    secondaryCta: {
      label: str(secondary, "label", "Talk to Counsellor"),
      href: str(secondary, "href", "/contact-us"),
    },
    heroImage: str(hero, "heroImage"),
    heroImageAlt: str(hero, "heroImageAlt", "Empiric community meetup"),
    stats,
  };
}

function toMeetupEvent(m: BackendMeetup): MeetupEvent {
  const mode = m.modeNormalized ?? normalizeMode(m.mode);
  return {
    id: m.id,
    slug: m.slug,
    title: m.title,
    topic: m.topic ?? "",
    dateLabel: m.dateLabel ?? "",
    timeLabel: m.timeLabelResolved ?? m.timeLabel ?? "",
    locationLabel: m.locationLabel ?? m.location ?? (mode === "online" ? "Online" : ""),
    durationLabel: m.durationLabel ?? undefined,
    image: m.heroImageUrl ?? "",
    isFree: m.isFree !== false,
    href: `/resources/meetups#${m.slug}`,
    mode,
    summary: m.summary ?? "",
    agenda: Array.isArray(m.agenda) ? m.agenda : [],
    hostName: m.hostName ?? "",
    hostRole: m.hostRole ?? "",
    seatsLabel: m.seatsLabel ?? "",
    whatToExpect: Array.isArray(m.whatToExpect) ? m.whatToExpect : [],
  };
}

function toHighlight(m: BackendMeetup): MeetupHighlight {
  const mode = m.modeNormalized ?? normalizeMode(m.mode);
  return {
    id: m.id,
    title: m.title,
    topic: m.topic ?? "",
    city: m.city ?? (mode === "online" ? "Online" : m.locationLabel?.split(",")[0]?.trim() || ""),
    dateLabel: m.dateLabel ?? "",
    attendeesLabel: m.attendeesLabel ?? "",
    mode,
    image: m.heroImageUrl ?? "",
    summary: m.summary ?? "",
    hostName: m.hostName ?? "",
    hostRole: m.hostRole ?? "",
    takeaways: Array.isArray(m.takeaways) ? m.takeaways : [],
    ratingLabel: m.ratingLabel ?? undefined,
    iconKey: m.iconKey ?? undefined,
    tone: m.tone ?? undefined,
  };
}

export async function getMeetupsListingData(): Promise<MeetupsListingData> {
  const [page, meetupsRes] = await Promise.all([
    getMeetupsPage(),
    getBackendJsonList<BackendMeetup>("/resources/meetups"),
  ]);

  const why = asObj(page?.whyJson);
  const upcomingSection = asObj(page?.upcomingSectionJson);
  const highlightsSection = asObj(page?.highlightsSectionJson);
  const webinars = asObj(page?.webinarsStripJson);
  const cta = asObj(page?.ctaJson);

  const whyItems = Array.isArray(why.items)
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

  const all = meetupsRes?.items ?? [];
  const upcoming = all
    .filter((m) => !m.isPast)
    .sort((a, b) => {
      const ta = a.scheduledAt ? new Date(a.scheduledAt).getTime() : Number.MAX_SAFE_INTEGER;
      const tb = b.scheduledAt ? new Date(b.scheduledAt).getTime() : Number.MAX_SAFE_INTEGER;
      return ta - tb;
    })
    .map(toMeetupEvent);
  const highlights = all
    .filter((m) => m.isPast)
    .sort((a, b) => {
      const ta = a.scheduledAt ? new Date(a.scheduledAt).getTime() : 0;
      const tb = b.scheduledAt ? new Date(b.scheduledAt).getTime() : 0;
      return tb - ta;
    })
    .map(toHighlight);

  return {
    why: {
      eyebrow: str(why, "eyebrow"),
      heading: str(why, "heading"),
      subtext: str(why, "subtext"),
      items: whyItems,
    },
    upcomingEyebrow: str(upcomingSection, "eyebrow", "Coming Up"),
    upcomingHeading: str(upcomingSection, "heading"),
    upcomingSubtext: str(upcomingSection, "subtext"),
    upcoming,
    highlightsEyebrow: str(highlightsSection, "eyebrow", "From the Community"),
    highlightsHeading: str(highlightsSection, "heading"),
    highlightsSubtext: str(highlightsSection, "subtext"),
    highlights,
    webinarsEyebrow: str(webinars, "eyebrow", "Live Online"),
    webinarsHeading: str(webinars, "heading"),
    webinarsSubtext: str(webinars, "subtext"),
    cta: {
      eyebrow: str(cta, "eyebrow"),
      heading: str(cta, "heading"),
      ctaLabel: str(cta, "ctaLabel", "Join the Community"),
      ctaHref: str(cta, "ctaHref", "/contact-us"),
      image: str(cta, "image"),
      imageAlt: str(cta, "imageAlt", "Join the Empiric meetup community"),
    },
    seo: page?.seo ?? null,
  };
}
