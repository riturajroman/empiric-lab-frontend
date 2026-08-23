/**
 * Meetups listing — fully backend-driven (MeetupsPage + Meetup rows).
 */
import { getBackendJson, getBackendJsonList } from "@/lib/backend-content";
import { resolveHeroCtaHref } from "@/lib/contact-href";
import { parseComingSoon } from "@/lib/resource-coming-soon";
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
  comingSoonJson?: unknown;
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
  meetingUrl?: string | null;
  venueName?: string | null;
  address?: string | null;
  googleMapsUrl?: string | null;
  isCancelled?: boolean;
  cancelledAt?: string | null;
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

const DEFAULT_MEETUPS_HERO: ResourcePageData = {
  resource: {
    id: "meetups",
    slug: "meetups",
    label: "Meetups",
    description: "Connect with practitioners and leaders in interactive local and online meetups.",
  },
  breadcrumbs: [
    { id: "home", label: "Home", href: "/", isHome: true },
    { id: "current", label: "Meetups" },
  ],
  heading: "Empiric Community Meetups",
  subtext: "Connect with practitioners, Agile coaches, and industry leaders in interactive local and online meetups.",
  enrolled: {
    avatars: ["/user1.jpg", "/user2.jpg", "/user3.jpg", "/user4.jpg", "/user5.jpg"],
    label: "144,000+ Learners",
  },
  features: [
    { id: "interactive", label: "Interactive roundtables with real program leaders." },
    { id: "practical", label: "Practical discussion topics and live Q&A." },
    { id: "network", label: "Network with peers across top global enterprises." },
  ],
  primaryCta: {
    label: "Explore Meetups",
    href: "#upcoming-meetups",
  },
  secondaryCta: {
    label: "Join Community",
    href: "#upcoming-meetups",
  },
  heroImage: "/images/course-detail/hero-course-inner.webp",
  heroImageAlt: "Empiric Meetups",
  stats: [
    { id: "stat-0", value: "500K+", label: "Professionals", icon: "lucide:users", tone: "green" },
    { id: "stat-1", value: "150+", label: "Global Trainers", icon: "lucide:award", tone: "amber" },
    { id: "stat-2", value: "300+", label: "Workshops/Mo", icon: "lucide:building-2", tone: "pink" },
    { id: "stat-3", value: "130+", label: "Countries", icon: "lucide:globe", tone: "blue" },
  ],
};

export async function getMeetupsHeroData(): Promise<ResourcePageData> {
  const page = await getMeetupsPage();
  if (!page) return DEFAULT_MEETUPS_HERO;

  const hero = asObj(page.heroJson);

  const enrolled = asObj(hero.enrolled);
  const avatars = Array.isArray(enrolled.avatars)
    ? (enrolled.avatars as string[]).filter((a) => typeof a === "string" && a)
    : DEFAULT_MEETUPS_HERO.enrolled.avatars;
  const features = Array.isArray(hero.features)
    ? (hero.features as { id?: string; label?: string }[])
        .filter((f) => f && typeof f.label === "string")
        .map((f, i) => ({ id: f.id || `feature-${i}`, label: f.label as string }))
    : DEFAULT_MEETUPS_HERO.features;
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
    : DEFAULT_MEETUPS_HERO.stats;

  const primary = asObj(hero.primaryCta);
  const secondary = asObj(hero.secondaryCta);

  return {
    resource: {
      id: "meetups",
      slug: "meetups",
      label: "Meetups",
      description: str(hero, "subtext", DEFAULT_MEETUPS_HERO.resource.description),
    },
    breadcrumbs: [
      { id: "home", label: "Home", href: "/", isHome: true },
      { id: "current", label: "Meetups" },
    ],
    heading: str(hero, "heading", DEFAULT_MEETUPS_HERO.heading),
    subtext: str(hero, "subtext", DEFAULT_MEETUPS_HERO.subtext),
    enrolled: {
      avatars,
      label: str(enrolled, "label", DEFAULT_MEETUPS_HERO.enrolled.label),
    },
    features: features.length > 0 ? features : DEFAULT_MEETUPS_HERO.features,
    primaryCta: {
      label: str(primary, "label", DEFAULT_MEETUPS_HERO.primaryCta.label),
      href: resolveHeroCtaHref(str(primary, "href"), str(primary, "label"), "#upcoming-meetups"),
    },
    secondaryCta: {
      label: str(secondary, "label", DEFAULT_MEETUPS_HERO.secondaryCta?.label ?? "Join Community"),
      href: resolveHeroCtaHref(str(secondary, "href"), str(secondary, "label"), "#upcoming-meetups"),
    },
    heroImage: str(hero, "heroImage", DEFAULT_MEETUPS_HERO.heroImage),
    heroImageAlt: str(hero, "heroImageAlt", DEFAULT_MEETUPS_HERO.heroImageAlt),
    stats: stats.length > 0 ? stats : DEFAULT_MEETUPS_HERO.stats,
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
    href: `/meetups#${m.slug}`,
    mode,
    summary: m.summary ?? "",
    agenda: Array.isArray(m.agenda) ? m.agenda : [],
    hostName: m.hostName ?? "",
    hostRole: m.hostRole ?? "",
    seatsLabel: m.seatsLabel ?? "",
    whatToExpect: Array.isArray(m.whatToExpect) ? m.whatToExpect : [],
    city: m.city ?? (mode === "online" ? "Online" : m.locationLabel?.split(",")[0]?.trim() || ""),
    venueName: m.venueName ?? (mode !== "online" ? m.location || undefined : undefined),
    address: m.address ?? undefined,
    googleMapsUrl: m.googleMapsUrl ?? undefined,
    meetingUrl: m.meetingUrl ?? undefined,
    scheduledAt: m.scheduledAt ?? undefined,
    isCancelled: Boolean(m.isCancelled),
  };
}

function toHighlight(m: BackendMeetup): MeetupHighlight {
  const mode = m.modeNormalized ?? normalizeMode(m.mode);

  // Auto-generate takeaways from whatToExpect/agenda/summary if not explicitly provided
  let takeaways = Array.isArray(m.takeaways) ? m.takeaways.filter(Boolean) : [];
  if (takeaways.length === 0) {
    if (Array.isArray(m.whatToExpect) && m.whatToExpect.length > 0) {
      takeaways = m.whatToExpect.slice(0, 3);
    } else if (Array.isArray(m.agenda) && m.agenda.length > 0) {
      takeaways = m.agenda.slice(0, 3);
    } else if (m.summary) {
      takeaways = [m.summary];
    } else {
      takeaways = [
        "Practical agile and product delivery patterns discussed",
        "Hands-on case studies and interactive problem-solving",
        "Peer networking with senior agile practitioners",
      ];
    }
  }

  const attendeesLabel =
    m.attendeesLabel ||
    (m.seatsLabel ? `${m.seatsLabel.replace(/seats?/i, "").trim()} community attendees` : "50+ attendees");

  return {
    id: m.id,
    title: m.title,
    topic: m.topic ?? "Agile Community",
    city: m.city ?? (mode === "online" ? "Online" : m.locationLabel?.split(",")[0]?.trim() || "Online"),
    dateLabel: m.dateLabel ?? "Recent Meetup",
    attendeesLabel,
    mode,
    image: m.heroImageUrl ?? "",
    summary: m.summary ?? "Interactive session with hands-on practice, community networking, and real-world takeaways.",
    hostName: m.hostName ?? "Empiric Lead Coach",
    hostRole: m.hostRole ?? "Agile Practitioner",
    takeaways,
    ratingLabel: m.ratingLabel || "4.9 · Highly rated",
    iconKey: m.iconKey || "lucide:users",
    tone: m.tone || "blue",
    venueName: m.venueName ?? undefined,
    address: m.address ?? undefined,
    googleMapsUrl: m.googleMapsUrl ?? undefined,
    meetingUrl: m.meetingUrl ?? undefined,
    isCancelled: Boolean(m.isCancelled),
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

  const now = Date.now();
  const all = (meetupsRes?.items ?? []).filter((m) => !m.isCancelled);

  // Upcoming: scheduled in the future and not past
  const upcoming = all
    .filter((m) => {
      if (m.isPast) return false;
      if (!m.scheduledAt) return true;
      return new Date(m.scheduledAt).getTime() >= now;
    })
    .sort((a, b) => {
      const ta = a.scheduledAt ? new Date(a.scheduledAt).getTime() : Number.MAX_SAFE_INTEGER;
      const tb = b.scheduledAt ? new Date(b.scheduledAt).getTime() : Number.MAX_SAFE_INTEGER;
      return ta - tb;
    })
    .map(toMeetupEvent);

  // Highlights: automatically generated from all meetups that have ended (past date)
  const highlights = all
    .filter((m) => {
      if (m.isPast) return true;
      if (!m.scheduledAt) return false;
      return new Date(m.scheduledAt).getTime() < now;
    })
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
    upcomingEyebrow: str(upcomingSection, "eyebrow"),
    upcomingHeading: str(upcomingSection, "heading"),
    upcomingSubtext: str(upcomingSection, "subtext"),
    upcoming,
    highlightsEyebrow: str(highlightsSection, "eyebrow"),
    highlightsHeading: str(highlightsSection, "heading"),
    highlightsSubtext: str(highlightsSection, "subtext"),
    highlights,
    webinarsEyebrow: str(webinars, "eyebrow"),
    webinarsHeading: str(webinars, "heading"),
    webinarsSubtext: str(webinars, "subtext"),
    cta: {
      eyebrow: str(cta, "eyebrow"),
      heading: str(cta, "heading"),
      ctaLabel: str(cta, "ctaLabel"),
      ctaHref: str(cta, "ctaHref"),
      image: str(cta, "image"),
      imageAlt: str(cta, "imageAlt"),
    },
    seo: page?.seo ?? null,
    comingSoon: parseComingSoon(page?.comingSoonJson),
  };
}
