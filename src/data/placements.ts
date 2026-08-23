/**
 * Placements listing — fully backend-driven from PlacementsPage (+ partners).
 * Success stories are testimonials embedded in storiesSectionJson — not a separate resource.
 */
import { getBackendJson } from "@/lib/backend-content";
import { resolveHeroCtaHref } from "@/lib/contact-href";
import { parseComingSoon } from "@/lib/resource-coming-soon";
import type { PublicSeoMeta } from "@/lib/seo";
import type {
  PlacementCourseOption,
  PlacementPartnerLogo,
  PlacementStory,
  PlacementWhyItem,
  PlacementsListingData,
} from "@/types/placements";
import type { ResourcePageData } from "@/types/resource";
import type { PageHeroStat } from "@/types/page-hero";

type BackendPage = {
  id: string;
  heroJson?: Record<string, unknown> | null;
  whyJson?: Record<string, unknown> | null;
  storiesSectionJson?: Record<string, unknown> | null;
  partnersSectionJson?: Record<string, unknown> | null;
  ctaJson?: Record<string, unknown> | null;
  webinarsStripJson?: Record<string, unknown> | null;
  comingSoonJson?: unknown;
  seo?: PublicSeoMeta | null;
};

type BackendPartner = {
  id: string;
  name: string;
  logoUrl?: string | null;
};

function asObj(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function str(obj: Record<string, unknown>, key: string, fallback = ""): string {
  const v = obj[key];
  return typeof v === "string" && v ? v : fallback;
}

export async function getPlacementsPage(): Promise<BackendPage | null> {
  return getBackendJson<BackendPage>("/resources/placements/page");
}

const DEFAULT_PLACEMENTS_HERO: ResourcePageData = {
  resource: {
    id: "placements",
    slug: "placements",
    label: "Placements",
    description: "Career outcomes, hiring partners, and alumni transformations.",
  },
  breadcrumbs: [
    { id: "home", label: "Home", href: "/", isHome: true },
    { id: "resources", label: "Resources", href: "/resources" },
    { id: "current", label: "Placements" },
  ],
  heading: "Career Outcomes & Placement Support",
  subtext: "Discover how Empiric certified learners transform their careers and secure roles across global enterprise teams.",
  enrolled: {
    avatars: ["/user1.jpg", "/user2.jpg", "/user3.jpg", "/user4.jpg", "/user5.jpg"],
    label: "144,000+ Learners",
  },
  features: [
    { id: "mentorship", label: "Dedicated resume and interview coaching support." },
    { id: "partners", label: "Hiring connections with Fortune 500 tech enterprises." },
    { id: "growth", label: "Average 40%+ salary hike reported by placed alumni." },
  ],
  primaryCta: {
    label: "View Success Stories",
    href: "#success-stories",
  },
  secondaryCta: {
    label: "Contact Placement Team",
    href: "/contact-us",
  },
  heroImage: "/images/course-detail/hero-course-inner.webp",
  heroImageAlt: "Placement outcomes at Empiric",
  stats: [
    { id: "stat-0", value: "500K+", label: "Professional Enrolled", icon: "lucide:user", tone: "green" },
    { id: "stat-1", value: "150+", label: "Global Trainers", icon: "lucide:users", tone: "amber" },
    { id: "stat-2", value: "300+", label: "Workshops/Month", icon: "lucide:building-2", tone: "pink" },
    { id: "stat-3", value: "130+", label: "Countries", icon: "lucide:globe", tone: "blue" },
  ],
};

export async function getPlacementsHeroData(): Promise<ResourcePageData> {
  const page = await getPlacementsPage();
  if (!page) return DEFAULT_PLACEMENTS_HERO;

  const hero = asObj(page.heroJson);
  const enrolled = asObj(hero.enrolled);
  const avatars = Array.isArray(enrolled.avatars)
    ? (enrolled.avatars as string[]).filter((a) => typeof a === "string" && a)
    : DEFAULT_PLACEMENTS_HERO.enrolled.avatars;
  const features = Array.isArray(hero.features)
    ? (hero.features as { id?: string; label?: string }[])
        .filter((f) => f && typeof f.label === "string")
        .map((f, i) => ({ id: f.id || `feature-${i}`, label: f.label as string }))
    : DEFAULT_PLACEMENTS_HERO.features;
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
    : DEFAULT_PLACEMENTS_HERO.stats;

  const primary = asObj(hero.primaryCta);
  const secondary = asObj(hero.secondaryCta);

  return {
    resource: {
      id: "placements",
      slug: "placements",
      label: "Placements",
      description: str(hero, "subtext", DEFAULT_PLACEMENTS_HERO.resource.description),
    },
    breadcrumbs: [
      { id: "home", label: "Home", href: "/", isHome: true },
      { id: "resources", label: "Resources", href: "/resources" },
      { id: "current", label: "Placements" },
    ],
    heading: str(hero, "heading", DEFAULT_PLACEMENTS_HERO.heading),
    subtext: str(hero, "subtext", DEFAULT_PLACEMENTS_HERO.subtext),
    enrolled: {
      avatars,
      label: str(enrolled, "label", DEFAULT_PLACEMENTS_HERO.enrolled.label),
    },
    features: features.length > 0 ? features : DEFAULT_PLACEMENTS_HERO.features,
    primaryCta: {
      label: str(primary, "label", DEFAULT_PLACEMENTS_HERO.primaryCta.label),
      href: resolveHeroCtaHref(str(primary, "href"), str(primary, "label"), "#success-stories"),
    },
    secondaryCta: {
      label: str(secondary, "label", DEFAULT_PLACEMENTS_HERO.secondaryCta?.label ?? "Contact Placement Team"),
      href: resolveHeroCtaHref(str(secondary, "href"), str(secondary, "label"), "#success-stories"),
    },
    heroImage: str(hero, "heroImage", DEFAULT_PLACEMENTS_HERO.heroImage),
    heroImageAlt: str(hero, "heroImageAlt", DEFAULT_PLACEMENTS_HERO.heroImageAlt),
    stats: stats.length > 0 ? stats : DEFAULT_PLACEMENTS_HERO.stats,
  };
}

export async function getPlacementsListingData(): Promise<PlacementsListingData> {
  const [page, partners] = await Promise.all([
    getPlacementsPage(),
    getBackendJson<BackendPartner[]>("/resources/placements/partners"),
  ]);

  const why = asObj(page?.whyJson);
  const storiesSection = asObj(page?.storiesSectionJson);
  const partnersSection = asObj(page?.partnersSectionJson);
  const webinars = asObj(page?.webinarsStripJson);
  const cta = asObj(page?.ctaJson);

  const whyItems: PlacementWhyItem[] = Array.isArray(why.items)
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

  const storyItems: PlacementStory[] = Array.isArray(storiesSection.items)
    ? (storiesSection.items as Record<string, unknown>[])
        .filter((s) => s && typeof s === "object" && typeof s.name === "string" && s.name)
        .map((s, idx) => ({
          id: typeof s.id === "string" ? s.id : `story-${idx}`,
          quote: typeof s.quote === "string" ? s.quote : "",
          name: s.name as string,
          role:
            typeof s.roleTitle === "string"
              ? s.roleTitle
              : typeof s.role === "string"
                ? s.role
                : "",
          avatar:
            typeof s.photoUrl === "string"
              ? s.photoUrl
              : typeof s.avatar === "string"
                ? s.avatar
                : "",
          linkedinHref: typeof s.linkedinHref === "string" ? s.linkedinHref : "",
          company: typeof s.company === "string" ? s.company : "",
          packageLabel: typeof s.packageLabel === "string" ? s.packageLabel : "",
          transitionLabel: typeof s.transitionLabel === "string" ? s.transitionLabel : "",
        }))
    : [];

  const logos: PlacementPartnerLogo[] = (partners ?? [])
    .filter((p) => p.logoUrl)
    .map((p) => ({ id: p.id, name: p.name, src: p.logoUrl as string }));

  return {
    why: {
      eyebrow: str(why, "eyebrow"),
      heading: str(why, "heading"),
      subtext: str(why, "subtext"),
      items: whyItems,
    },
    stories: {
      eyebrow: str(storiesSection, "eyebrow"),
      heading: str(storiesSection, "heading"),
      description: str(storiesSection, "description"),
      items: storyItems,
    },
    partners: {
      eyebrow: str(partnersSection, "eyebrow"),
      heading: str(partnersSection, "heading"),
      logos,
    },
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

type BackendCourseRow = {
  id?: string;
  title?: string | null;
  slug?: string | null;
  category?: { name?: string | null; slug?: string | null } | null;
};

/** Published course titles for the placements "Applying for" dropdown. */
export async function getPlacementCourseOptions(): Promise<PlacementCourseOption[]> {
  const rows = await getBackendJson<BackendCourseRow[]>("/courses");
  const seen = new Set<string>();
  const options: PlacementCourseOption[] = [];

  for (const row of rows ?? []) {
    const title = typeof row.title === "string" ? row.title.trim() : "";
    const id = typeof row.id === "string" && row.id ? row.id : "";
    if (!title || !id || seen.has(id)) continue;
    seen.add(id);
    options.push({
      id,
      title,
      category: typeof row.category?.name === "string" ? row.category.name.trim() : "",
    });
  }

  return options.sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: "base" }));
}
