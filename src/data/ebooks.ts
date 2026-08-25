/**
 * Free E-Books listing — fully backend-driven (page + categories + books).
 * Clean, dedicated module so reference-books can have its own independent schema & components.
 */
import { getBackendJson, getBackendJsonList } from "@/lib/backend-content";
import { resolveHeroCtaHref } from "@/lib/contact-href";
import { parseComingSoon } from "@/lib/resource-coming-soon";
import type { PublicSeoMeta } from "@/lib/seo";
import { getToneClasses } from "@/data/interview-questions";
import type {
  EbookCard,
  EbookCategoryFilter,
  EbooksListingData,
} from "@/types/ebooks";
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
  bookCount?: number;
};

type BackendBook = {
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
  coverImageAlt?: string | null;
  fileUrl?: string | null;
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

function mapBook(book: BackendBook): EbookCard {
  const category = book.category;
  const categoryId = category?.id ?? book.categoryId ?? "uncategorized";
  const categoryLabel = category?.label ?? book.categoryLabel ?? "Ebook";
  const pages = book.pages != null ? `${book.pages} pages` : "Ebook";
  return {
    id: book.id,
    slug: book.slug,
    title: book.title,
    description: book.description ?? "",
    categoryId,
    categoryLabel,
    pages,
    format: book.format || "",
    image: book.coverImageUrl || "",
    imageAlt: book.coverImageAlt || book.title,
    fileUrl: book.fileUrl ?? book.ebookPdfs?.[0]?.url ?? null,
    ebookPdfs: Array.isArray(book.ebookPdfs) ? book.ebookPdfs : [],
    iconUrl: book.iconUrl ?? category?.iconUrl ?? null,
    icon: book.iconKey || category?.iconKey || "lucide:book-open",
    tone: book.tone || category?.tone || "blue",
  };
}

export async function getEbooksPage(): Promise<BackendPage | null> {
  return (
    (await getBackendJson<BackendPage>("/resources/free-ebooks/page")) ??
    (await getBackendJson<BackendPage>("/resources/reference-books/page"))
  );
}

const DEFAULT_EBOOKS_HERO: ResourcePageData = {
  resource: {
    id: "free-ebooks",
    slug: "free-ebooks",
    label: "Free E-Books",
    description: "Recommended reading, study guides, and practitioner handbooks.",
  },
  breadcrumbs: [
    { id: "home", label: "Home", href: "/", isHome: true },
    { id: "resources", label: "Resources", href: "/resources" },
    { id: "current", label: "Free E-Books" },
  ],
  heading: "Essential Free E-Books & Reading Guides",
  subtext:
    "Deepen your understanding with hand-picked books and guides covering Agile, SAFe, and modern project leadership.",
  enrolled: {
    avatars: ["/user1.jpg", "/user2.jpg", "/user3.jpg", "/user4.jpg", "/user5.jpg"],
    label: "144,000+ Learners",
  },
  features: [
    { id: "curated", label: "Curated by experienced coaches and certified practitioners." },
    { id: "handbooks", label: "Practical frameworks, templates, and reference guides." },
    { id: "foundational", label: "Foundational and advanced material for every stage." },
  ],
  primaryCta: {
    label: "Browse Books",
    href: "#resources",
  },
  secondaryCta: {
    label: "Contact Learning Advisor",
    href: "/contact-us",
  },
  heroImage: "/images/course-detail/hero-course-inner.webp",
  heroImageAlt: "Free E-Books at Empiric",
  stats: [
    { id: "stat-0", value: "500K+", label: "Professional Enrolled", icon: "lucide:user", tone: "green" },
    { id: "stat-1", value: "150+", label: "Global Trainers", icon: "lucide:users", tone: "amber" },
    { id: "stat-2", value: "300+", label: "Workshops/Month", icon: "lucide:building-2", tone: "pink" },
    { id: "stat-3", value: "130+", label: "Countries", icon: "lucide:globe", tone: "blue" },
  ],
};

export async function getEbooksHeroData(): Promise<ResourcePageData> {
  const page = await getEbooksPage();
  if (!page) return DEFAULT_EBOOKS_HERO;

  const hero = asObj(page.heroJson);
  const enrolled = asObj(hero.enrolled);
  const avatars = Array.isArray(enrolled.avatars)
    ? (enrolled.avatars as string[]).filter((a) => typeof a === "string" && a)
    : DEFAULT_EBOOKS_HERO.enrolled.avatars;
  const features = Array.isArray(hero.features)
    ? (hero.features as { id?: string; label?: string }[])
        .filter((f) => f && typeof f.label === "string")
        .map((f, i) => ({ id: f.id || `feature-${i}`, label: f.label as string }))
    : DEFAULT_EBOOKS_HERO.features;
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
    : DEFAULT_EBOOKS_HERO.stats;

  const primary = asObj(hero.primaryCta);
  const secondary = asObj(hero.secondaryCta);

  return {
    resource: {
      id: "free-ebooks",
      slug: "free-ebooks",
      label: "Free E-Books",
      description: str(hero, "subtext", DEFAULT_EBOOKS_HERO.resource.description),
    },
    breadcrumbs: [
      { id: "home", label: "Home", href: "/", isHome: true },
      { id: "resources", label: "Resources", href: "/resources" },
      { id: "current", label: "Free E-Books" },
    ],
    heading: str(hero, "heading", DEFAULT_EBOOKS_HERO.heading),
    subtext: str(hero, "subtext", DEFAULT_EBOOKS_HERO.subtext),
    enrolled: {
      avatars,
      label: str(enrolled, "label", DEFAULT_EBOOKS_HERO.enrolled.label),
    },
    features: features.length > 0 ? features : DEFAULT_EBOOKS_HERO.features,
    primaryCta: {
      label: str(primary, "label", DEFAULT_EBOOKS_HERO.primaryCta.label),
      href: resolveHeroCtaHref(str(primary, "href"), str(primary, "label"), "#resources"),
    },
    secondaryCta: {
      label: str(secondary, "label", DEFAULT_EBOOKS_HERO.secondaryCta?.label ?? "Contact Learning Advisor"),
      href: resolveHeroCtaHref(str(secondary, "href"), str(secondary, "label"), "#resources"),
    },
    heroImage: str(hero, "heroImage", DEFAULT_EBOOKS_HERO.heroImage),
    heroImageAlt: str(hero, "heroImageAlt", DEFAULT_EBOOKS_HERO.heroImageAlt),
    stats: stats.length > 0 ? stats : DEFAULT_EBOOKS_HERO.stats,
  };
}

export async function getEbooksListingData(): Promise<EbooksListingData> {
  const [page, categories, books] = await Promise.all([
    getEbooksPage(),
    getBackendJson<BackendCategory[]>("/resources/free-ebooks/categories").then(
      (res) => res ?? getBackendJson<BackendCategory[]>("/resources/reference-books/categories")
    ),
    getBackendJsonList<BackendBook>("/resources/free-ebooks").then(
      (res) => (res?.items && res.items.length > 0 ? res : getBackendJsonList<BackendBook>("/resources/reference-books"))
    ),
  ]);

  const explorer = asObj(page?.explorerJson);
  const webinars = asObj(page?.webinarsStripJson);
  const cta = asObj(page?.ctaJson);

  const cards = (books?.items ?? []).map(mapBook);
  const cats = categories ?? [];

  const categoryItems: EbookCategoryFilter[] = cats
    .map((cat) => {
      const count = cards.filter((c) => c.categoryId === cat.id).length;
      return {
        id: cat.id,
        slug: cat.slug,
        label: cat.label,
        count,
        icon: cat.iconKey || "lucide:book-open",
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

/** Aliases for convenience */
export const getFreeEbooksPage = getEbooksPage;
export const getFreeEbooksHeroData = getEbooksHeroData;
export const getFreeEbooksListingData = getEbooksListingData;
