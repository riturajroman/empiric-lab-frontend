/**
 * Podcasts listing — dynamic backend-driven (page settings + categories + podcast episodes).
 * Public page at /podcasts.
 */
import { getBackendJson, getBackendJsonList } from "@/lib/backend-content";
import { parseComingSoon } from "@/lib/resource-coming-soon";
import type { PublicSeoMeta } from "@/lib/seo";
import { getToneClasses } from "@/data/interview-questions";
import type { ResourcePageData } from "@/types/resource";
import type { PageHeroStat } from "@/types/page-hero";
import { resolveHeroCtaHref, CONTACT_FORM_HREF } from "@/lib/contact-href";
import type {
  PodcastItem,
  PodcastCategoryFilter,
  PodcastsListingData,
} from "@/types/podcasts";

export { getToneClasses };

type BackendCategory = {
  id: string;
  slug: string;
  label: string;
  iconKey?: string | null;
  iconUrl?: string | null;
  tone?: string | null;
  podcastCount?: number;
  order?: number;
};

type BackendPodcast = {
  id: string;
  slug: string;
  title: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  order: number;
  kind: "audio" | "video";
  guestName?: string | null;
  durationLabel?: string | null;
  episodeLabel?: string | null;
  description?: string | null;
  summary?: string | null;
  mediaId?: string | null;
  mediaUrl?: string | null;
  embedUrl?: string | null;
  coverMediaId?: string | null;
  coverImageUrl?: string | null;
  heroMediaId?: string | null;
  heroImageUrl?: string | null;
  featured?: boolean;
  categoryId?: string | null;
  categoryLabel?: string | null;
  categorySlug?: string | null;
  tone?: string | null;
  iconKey?: string | null;
  createdAt: string;
  updatedAt: string;
  category?: BackendCategory | null;
};

type BackendPage = {
  id: string;
  heroJson?: Record<string, unknown> | null;
  explorerJson?: Record<string, unknown> | null;
  ctaJson?: Record<string, unknown> | null;
  comingSoonJson?: unknown;
  seo?: PublicSeoMeta | null;
};

function asObj(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function str(obj: Record<string, unknown>, key: string, fallback = ""): string {
  const v = obj[key];
  return typeof v === "string" && v ? v : fallback;
}

function mapPodcast(raw: BackendPodcast): PodcastItem {
  const category = raw.category;
  return {
    id: raw.id,
    slug: raw.slug,
    title: raw.title,
    status: raw.status || "PUBLISHED",
    order: typeof raw.order === "number" ? raw.order : 0,
    kind: raw.kind === "video" ? "video" : "audio",
    guestName: raw.guestName ?? null,
    durationLabel: raw.durationLabel ?? null,
    episodeLabel: raw.episodeLabel ?? null,
    description: raw.description ?? raw.summary ?? null,
    summary: raw.summary ?? raw.description ?? null,
    mediaId: raw.mediaId ?? null,
    mediaUrl: raw.mediaUrl ?? null,
    embedUrl: raw.embedUrl ?? null,
    coverMediaId: raw.coverMediaId ?? raw.heroMediaId ?? null,
    coverImageUrl: raw.coverImageUrl ?? raw.heroImageUrl ?? null,
    heroMediaId: raw.heroMediaId ?? raw.coverMediaId ?? null,
    heroImageUrl: raw.heroImageUrl ?? raw.coverImageUrl ?? null,
    featured: Boolean(raw.featured),
    categoryId: category?.id ?? raw.categoryId ?? null,
    categoryLabel: category?.label ?? raw.categoryLabel ?? "General",
    categorySlug: category?.slug ?? raw.categorySlug ?? "general",
    tone: raw.tone || category?.tone || "blue",
    iconKey: raw.iconKey || category?.iconKey || "lucide:mic",
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

export async function getPodcastsPage(): Promise<BackendPage | null> {
  return getBackendJson<BackendPage>("/resources/podcasts/page");
}

const DEFAULT_PODCASTS_HERO: ResourcePageData = {
  resource: {
    id: "podcasts",
    slug: "podcasts",
    label: "Podcasts",
    description:
      "Deep dive conversations with Agile leaders, enterprise coaches, and AI practitioners.",
  },
  breadcrumbs: [
    { id: "home", label: "Home", href: "/", isHome: true },
    { id: "resources", label: "Resources", href: "/resources" },
    { id: "current", label: "Podcasts" },
  ],
  heading: "Empiric Podcasts & Tech Discussions",
  subtext:
    "Deep dives with industry practitioners, enterprise leaders, and technical experts shaping modern software delivery, team agility, and AI innovation.",
  enrolled: {
    avatars: [
      "/user1.jpg",
      "/user2.jpg",
      "/user3.jpg",
      "/user4.jpg",
      "/user5.jpg",
    ],
    label: "144,000+ Listeners & Learners",
  },
  features: [
    {
      id: "practitioner",
      label: "Real-world transformation stories and practitioner perspectives.",
    },
    {
      id: "multi-format",
      label: "Available in audio and high-definition video formats.",
    },
    {
      id: "global-leaders",
      label: "Conversations with enterprise tech executives and coaches.",
    },
  ],
  primaryCta: {
    label: "Explore Episodes",
    href: "#episodes",
  },
  secondaryCta: {
    label: "Contact Learning Advisor",
    href: CONTACT_FORM_HREF,
  },
  heroImage: "/images/course-detail/hero-course-inner.webp",
  heroImageAlt: "Empiric Podcasts",
  stats: [
    {
      id: "stat-0",
      value: "500K+",
      label: "Professionals Reached",
      icon: "lucide:users",
      tone: "green",
    },
    {
      id: "stat-1",
      value: "150+",
      label: "Industry Guests",
      icon: "lucide:mic",
      tone: "amber",
    },
    {
      id: "stat-2",
      value: "50+",
      label: "Episodes Released",
      icon: "lucide:radio",
      tone: "pink",
    },
    {
      id: "stat-3",
      value: "4.9/5",
      label: "Listener Rating",
      icon: "lucide:star",
      tone: "blue",
    },
  ],
};

export async function getPodcastsHeroData(): Promise<ResourcePageData> {
  const page = await getPodcastsPage();
  if (!page) return DEFAULT_PODCASTS_HERO;

  const hero = asObj(page.heroJson);
  const enrolled = asObj(hero.enrolled);
  const avatars = Array.isArray(enrolled.avatars)
    ? (enrolled.avatars as string[]).filter((a) => typeof a === "string" && a)
    : DEFAULT_PODCASTS_HERO.enrolled.avatars;

  const features = Array.isArray(hero.features)
    ? (hero.features as { id?: string; label?: string }[])
        .filter((f) => f && typeof f.label === "string")
        .map((f, i) => ({
          id: f.id || `feature-${i}`,
          label: f.label as string,
        }))
    : DEFAULT_PODCASTS_HERO.features;

  const stats = Array.isArray(hero.stats)
    ? (hero.stats as Record<string, unknown>[])
        .filter((s) => s && typeof s === "object")
        .map(
          (s, i): PageHeroStat => ({
            id: typeof s.id === "string" ? s.id : `stat-${i}`,
            value: typeof s.value === "string" ? s.value : "",
            label: typeof s.label === "string" ? s.label : "",
            icon: typeof s.icon === "string" ? s.icon : "lucide:mic",
            tone: typeof s.tone === "string" ? s.tone : "blue",
          }),
        )
    : DEFAULT_PODCASTS_HERO.stats;

  const primary = asObj(hero.primaryCta);
  const secondary = asObj(hero.secondaryCta);

  return {
    resource: {
      id: "podcasts",
      slug: "podcasts",
      label: "Podcasts",
      description: str(
        hero,
        "subtext",
        DEFAULT_PODCASTS_HERO.resource.description,
      ),
    },
    breadcrumbs: [
      { id: "home", label: "Home", href: "/", isHome: true },
      { id: "resources", label: "Resources", href: "/resources" },
      { id: "current", label: "Podcasts" },
    ],
    heading: str(hero, "heading", DEFAULT_PODCASTS_HERO.heading),
    subtext: str(hero, "subtext", DEFAULT_PODCASTS_HERO.subtext),
    enrolled: {
      avatars,
      label: str(enrolled, "label", DEFAULT_PODCASTS_HERO.enrolled.label),
    },
    features: features.length > 0 ? features : DEFAULT_PODCASTS_HERO.features,
    primaryCta: {
      label: str(primary, "label", DEFAULT_PODCASTS_HERO.primaryCta.label),
      href: resolveHeroCtaHref(
        str(primary, "href"),
        str(primary, "label"),
        "#episodes",
      ),
    },
    secondaryCta: {
      label: str(
        secondary,
        "label",
        DEFAULT_PODCASTS_HERO.secondaryCta?.label ?? "Contact Learning Advisor",
      ),
      href: str(
        secondary,
        "href",
        DEFAULT_PODCASTS_HERO.secondaryCta?.href ?? CONTACT_FORM_HREF,
      ),
    },
    heroImage: str(hero, "heroImage", DEFAULT_PODCASTS_HERO.heroImage),
    heroImageAlt: str(hero, "heroImageAlt", DEFAULT_PODCASTS_HERO.heroImageAlt),
    stats: stats.length > 0 ? stats : DEFAULT_PODCASTS_HERO.stats,
  };
}

export async function getPodcastsListingData(): Promise<PodcastsListingData> {
  const [pageRes, categoriesRes, podcastsRes] = await Promise.all([
    getPodcastsPage(),
    getBackendJson<BackendCategory[]>("/resources/podcasts/categories"),
    getBackendJsonList<BackendPodcast>("/resources/podcasts"),
  ]);

  const explorerRaw = asObj(pageRes?.explorerJson);
  const ctaRaw = asObj(pageRes?.ctaJson);

  const explorer = {
    eyebrow: str(
      explorerRaw,
      "eyebrow",
      str(explorerRaw, "badge", "Listen & Learn"),
    ),
    heading: str(explorerRaw, "heading", "Explore All Podcast Episodes"),
    description: str(
      explorerRaw,
      "description",
      "Filter episodes by topic to listen to practical leadership insights and technical discussions.",
    ),
    searchPlaceholder: str(
      explorerRaw,
      "searchPlaceholder",
      "Search episodes by topic, speaker, or keyword…",
    ),
  };

  const rawPodcasts = podcastsRes?.items || [];
  const podcasts = rawPodcasts.map(mapPodcast);

  // Compute category counts from live podcasts
  const categoryCounts = new Map<string, number>();
  for (const pod of podcasts) {
    if (pod.categoryId) {
      categoryCounts.set(
        pod.categoryId,
        (categoryCounts.get(pod.categoryId) || 0) + 1,
      );
    }
  }

  const rawCategories = categoriesRes || [];
  const categories: PodcastCategoryFilter[] = rawCategories.map((c) => ({
    id: c.id,
    slug: c.slug,
    label: c.label,
    count: categoryCounts.get(c.id) || c.podcastCount || 0,
    icon: c.iconKey || "lucide:mic",
    iconUrl: c.iconUrl || null,
    tone: c.tone || "blue",
  }));

  const cta = {
    eyebrow: str(
      ctaRaw,
      "eyebrow",
      str(ctaRaw, "badge", "Have an inspiring story to share?"),
    ),
    heading: str(
      ctaRaw,
      "heading",
      "Be a Featured Speaker on Empiric Podcasts",
    ),
    ctaLabel: str(
      ctaRaw,
      "ctaLabel",
      str(ctaRaw, "buttonText", "Connect With Us"),
    ),
    ctaHref: str(
      ctaRaw,
      "ctaHref",
      str(ctaRaw, "buttonHref", CONTACT_FORM_HREF),
    ),
    image: str(ctaRaw, "image", "/images/course-detail/gril-cta.png"),
    imageAlt: str(ctaRaw, "imageAlt", "Connect with Empiric Podcasts team"),
  };

  const comingSoon = parseComingSoon(pageRes?.comingSoonJson);

  return {
    explorer,
    categories,
    podcasts,
    cta,
    comingSoon,
    seo: pageRes?.seo || null,
  };
}
