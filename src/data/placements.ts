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

export async function getPlacementsHeroData(): Promise<ResourcePageData | null> {
  const page = await getPlacementsPage();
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
            tone: typeof s.tone === "string" ? s.tone : "blue",
          }),
        )
    : [];

  const primary = asObj(hero.primaryCta);
  const secondary = asObj(hero.secondaryCta);

  return {
    resource: {
      id: "placements",
      slug: "placements",
      label: "Placements",
      description: str(hero, "subtext"),
    },
    breadcrumbs: [
      { id: "home", label: "Home", href: "/", isHome: true },
      { id: "resources", label: "Resources", href: "/resources" },
      { id: "current", label: "Placements" },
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
      href: resolveHeroCtaHref(str(primary, "href"), str(primary, "label"), "#success-stories"),
    },
    secondaryCta: {
      label: str(secondary, "label"),
      href: resolveHeroCtaHref(str(secondary, "href"), str(secondary, "label"), "#success-stories"),
    },
    heroImage: str(hero, "heroImage"),
    heroImageAlt: str(hero, "heroImageAlt"),
    stats,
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
