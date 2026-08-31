/**
 * Free Tools and Techniques listing — fully backend-driven (page + categories + tools).
 */
import { getBackendJson, getBackendJsonList } from "@/lib/backend-content";
import { resolveHeroCtaHref } from "@/lib/contact-href";
import { parseComingSoon } from "@/lib/resource-coming-soon";
import type { PublicSeoMeta } from "@/lib/seo";
import { getToneClasses } from "@/data/interview-questions";
import type {
  FreeToolCard,
  FreeToolCategoryFilter,
  FreeToolsListingData,
} from "@/types/free-tools";
import type { ResourcePageData } from "@/types/resource";
import type { PageHeroStat } from "@/types/page-hero";

export { getToneClasses };

type BackendCategory = {
  id: string;
  slug: string;
  label: string;
  iconKey?: string | null;
  iconUrl?: string | null;
  tone?: string | null;
  toolCount?: number;
  bookCount?: number;
};

type BackendTool = {
  id: string;
  slug: string;
  title: string;
  description?: string | null;
  pages?: number | null;
  format?: string | null;
  categoryId?: string | null;
  categoryLabel?: string | null;
  tone?: string | null;
  iconKey?: string | null;
  coverImageUrl?: string | null;
  coverImage?: string | null;
  coverImageAlt?: string | null;
  coverMedia?: { url?: string | null; alt?: string | null } | null;
  fileUrl?: string | null;
  ebookMediaIds?: string[] | null;
  ebookPdfs?: { id: string; url: string; label: string }[];
  iconUrl?: string | null;
  category?: BackendCategory | null;
};

type BackendPage = {
  id: string;
  heroJson?: Record<string, unknown> | null;
  explorerJson?: Record<string, unknown> | null;
  ctaJson?: Record<string, unknown> | null;
  webinarsStripJson?: Record<string, unknown> | null;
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

function mapTool(tool: BackendTool): FreeToolCard {
  const category = tool.category;
  const categoryId = category?.id ?? tool.categoryId ?? "uncategorized";
  const categoryLabel = category?.label ?? tool.categoryLabel ?? "Tool";
  const pages = tool.pages != null ? `${tool.pages} pages` : "Tool";
  const image =
    tool.coverImageUrl ||
    tool.coverImage ||
    tool.coverMedia?.url ||
    "";
  const imageAlt =
    tool.coverImageAlt ||
    tool.coverMedia?.alt ||
    tool.title;
  return {
    id: tool.id,
    slug: tool.slug,
    title: tool.title,
    description: tool.description ?? "",
    categoryId,
    categoryLabel,
    pages,
    format: tool.format || "",
    image,
    imageAlt,
    fileUrl: tool.fileUrl ?? tool.ebookPdfs?.[0]?.url ?? null,
    ebookPdfs: Array.isArray(tool.ebookPdfs) ? tool.ebookPdfs : [],
    iconUrl: tool.iconUrl ?? category?.iconUrl ?? null,
    icon: tool.iconKey || category?.iconKey || "lucide:wrench",
    tone: tool.tone || category?.tone || "blue",
  };
}

export async function getFreeToolsPage(): Promise<BackendPage | null> {
  return getBackendJson<BackendPage>("/resources/free-tools-and-techniques/page");
}

const DEFAULT_TOOLS_HERO: ResourcePageData = {
  resource: {
    id: "free-tools-and-techniques",
    slug: "free-tools-and-techniques",
    label: "Free Tools and Techniques",
    description: "Handy tools, frameworks, and practical templates to elevate Agile execution.",
  },
  breadcrumbs: [
    { id: "home", label: "Home", href: "/", isHome: true },
    { id: "resources", label: "Resources", href: "/resources" },
    { id: "current", label: "Free Tools and Techniques" },
  ],
  heading: "Free Tools & Techniques to Accelerate Your Agile Journey",
  subtext:
    "Explore expert-curated free templates, tools, and techniques that support delivery excellence and continuous improvement.",
  enrolled: {
    avatars: ["/user1.jpg", "/user2.jpg", "/user3.jpg", "/user4.jpg", "/user5.jpg"],
    label: "144,000+ Learners",
  },
  features: [
    { id: "free", label: "Free downloads and practical toolkits." },
    { id: "expert", label: "Curated by experienced coaches and enterprise agile practitioners." },
    { id: "templates", label: "Ready-to-use templates for real-world agile ceremonies." },
  ],
  primaryCta: {
    label: "Browse Tools",
    href: "#resources",
  },
  secondaryCta: {
    label: "Contact Learning Advisor",
    href: "/contact-us",
  },
  heroImage: "/images/course-detail/hero-course-inner.webp",
  heroImageAlt: "Free Tools and Techniques at Empiric",
  stats: [
    { id: "stat-0", value: "500K+", label: "Professional Enrolled", icon: "lucide:user", tone: "green" },
    { id: "stat-1", value: "150+", label: "Global Trainers", icon: "lucide:users", tone: "amber" },
    { id: "stat-2", value: "300+", label: "Workshops/Month", icon: "lucide:building-2", tone: "pink" },
    { id: "stat-3", value: "130+", label: "Countries", icon: "lucide:globe", tone: "blue" },
  ],
};

export async function getFreeToolsHeroData(): Promise<ResourcePageData> {
  const page = await getFreeToolsPage();
  if (!page) return DEFAULT_TOOLS_HERO;

  const hero = asObj(page.heroJson);
  const enrolled = asObj(hero.enrolled);
  const avatars = Array.isArray(enrolled.avatars)
    ? (enrolled.avatars as string[]).filter((a) => typeof a === "string" && a)
    : DEFAULT_TOOLS_HERO.enrolled.avatars;
  const features = Array.isArray(hero.features)
    ? (hero.features as { id?: string; label?: string }[])
        .filter((f) => f && typeof f.label === "string")
        .map((f, i) => ({ id: f.id || `feature-${i}`, label: f.label as string }))
    : DEFAULT_TOOLS_HERO.features;
  const stats = Array.isArray(hero.stats)
    ? (hero.stats as Record<string, unknown>[])
        .filter((s) => s && typeof s === "object")
        .map((s, i): PageHeroStat => ({
          id: typeof s.id === "string" ? s.id : `stat-${i}`,
          value: typeof s.value === "string" ? s.value : "",
          label: typeof s.label === "string" ? s.label : "",
          icon: typeof s.icon === "string" ? s.icon : "lucide:user",
          tone: (["green", "amber", "pink", "blue"].includes(String(s.tone))
            ? s.tone
            : "blue") as PageHeroStat["tone"],
        }))
    : DEFAULT_TOOLS_HERO.stats;

  const primary = asObj(hero.primaryCta);
  const secondary = asObj(hero.secondaryCta);

  return {
    resource: {
      id: "free-tools-and-techniques",
      slug: "free-tools-and-techniques",
      label: "Free Tools and Techniques",
      description: str(hero, "subtext", DEFAULT_TOOLS_HERO.resource.description),
    },
    breadcrumbs: [
      { id: "home", label: "Home", href: "/", isHome: true },
      { id: "resources", label: "Resources", href: "/resources" },
      { id: "current", label: "Free Tools and Techniques" },
    ],
    heading: str(hero, "heading", DEFAULT_TOOLS_HERO.heading),
    subtext: str(hero, "subtext", DEFAULT_TOOLS_HERO.subtext),
    enrolled: {
      avatars,
      label: str(enrolled, "label", DEFAULT_TOOLS_HERO.enrolled.label),
    },
    features: features.length > 0 ? features : DEFAULT_TOOLS_HERO.features,
    primaryCta: {
      label: str(primary, "label", DEFAULT_TOOLS_HERO.primaryCta.label),
      href: resolveHeroCtaHref(str(primary, "href"), str(primary, "label"), "#resources"),
    },
    secondaryCta: {
      label: str(secondary, "label", DEFAULT_TOOLS_HERO.secondaryCta?.label ?? "Contact Learning Advisor"),
      href: resolveHeroCtaHref(str(secondary, "href"), str(secondary, "label"), "#resources"),
    },
    heroImage: str(hero, "heroImage", DEFAULT_TOOLS_HERO.heroImage),
    heroImageAlt: str(hero, "heroImageAlt", DEFAULT_TOOLS_HERO.heroImageAlt),
    stats: stats.length > 0 ? stats : DEFAULT_TOOLS_HERO.stats,
  };
}

export async function getFreeToolsListingData(): Promise<FreeToolsListingData> {
  const [page, categories, tools] = await Promise.all([
    getFreeToolsPage(),
    getBackendJson<BackendCategory[]>("/resources/free-tools-and-techniques/categories"),
    getBackendJsonList<BackendTool>("/resources/free-tools-and-techniques"),
  ]);

  const explorer = asObj(page?.explorerJson);
  const webinars = asObj(page?.webinarsStripJson);
  const cta = asObj(page?.ctaJson);

  const cards = (tools?.items ?? []).map(mapTool);
  const cats = categories ?? [];

  const categoryItems: FreeToolCategoryFilter[] = cats
    .map((cat) => {
      const count = cards.filter((c) => c.categoryId === cat.id).length;
      return {
        id: cat.id,
        slug: cat.slug,
        label: cat.label,
        count,
        icon: cat.iconKey || "lucide:wrench",
        iconUrl: cat.iconUrl ?? null,
        tone: cat.tone || "blue",
      };
    })
    .filter((c) => c.count > 0);

  return {
    explorer: {
      eyebrow: str(explorer, "eyebrow"),
      heading: str(explorer, "heading"),
      description: str(explorer, "description"),
      gridLabel: str(explorer, "gridLabel"),
    },
    categories: [
      {
        id: "all",
        slug: "all",
        label: "All Categories",
        count: cards.length,
        icon: "lucide:layers",
        iconUrl: null,
        tone: "blue",
      },
      ...categoryItems,
    ],
    cards,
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
