/**
 * Reference Books listing — fully backend-driven (page + categories + reference books).
 * Public page at /resources/reference-books.
 */
import { getBackendJson, getBackendJsonList } from "@/lib/backend-content";
import { resolveHeroCtaHref } from "@/lib/contact-href";
import { parseComingSoon } from "@/lib/resource-coming-soon";
import type { PublicSeoMeta } from "@/lib/seo";
import { getToneClasses } from "@/data/interview-questions";
import type {
  ReferenceBookCardItem,
  ReferenceBookCategoryFilter,
  ReferenceBooksListingData,
} from "@/types/reference-books";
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
  categoryId?: string | null;
  categoryLabel?: string | null;
  tone?: string | null;
  iconKey?: string | null;
  coverImageUrl?: string | null;
  coverImageAlt?: string | null;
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

function mapBook(book: BackendBook): ReferenceBookCardItem {
  const category = book.category;
  const categoryId = category?.id ?? book.categoryId ?? "uncategorized";
  const categoryLabel = category?.label ?? book.categoryLabel ?? "Reference Book";
  return {
    id: book.id,
    slug: book.slug,
    title: book.title,
    categoryId,
    categoryLabel,
    image: book.coverImageUrl || "",
    imageAlt: book.coverImageAlt || book.title,
  };
}

export async function getReferenceBooksPage(): Promise<BackendPage | null> {
  return getBackendJson<BackendPage>("/resources/reference-books/page");
}

const DEFAULT_REFERENCE_BOOKS_HERO: ResourcePageData = {
  resource: {
    id: "reference-books",
    slug: "reference-books",
    label: "Reference Books",
    description: "Essential reference books and reading guides.",
  },
  breadcrumbs: [
    { id: "home", label: "Home", href: "/", isHome: true },
    { id: "resources", label: "Resources", href: "/resources" },
    { id: "current", label: "Reference Books" },
  ],
  heading: "Essential Reference Books & Reading Guides",
  subtext:
    "Explore our curated reference books and foundational guides covering Agile, Scrum, SAFe, and modern tech leadership.",
  enrolled: {
    avatars: ["/user1.jpg", "/user2.jpg", "/user3.jpg", "/user4.jpg", "/user5.jpg"],
    label: "144,000+ Learners",
  },
  features: [
    { id: "curated", label: "Curated by industry practitioners and certified leaders." },
    { id: "frameworks", label: "Foundational reading and industry standard publications." },
    { id: "practical", label: "Comprehensive reference guides for all skill levels." },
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
  heroImageAlt: "Reference Books at Empiric",
  stats: [
    { id: "stat-0", value: "500K+", label: "Professional Enrolled", icon: "lucide:user", tone: "green" },
    { id: "stat-1", value: "150+", label: "Global Trainers", icon: "lucide:users", tone: "amber" },
    { id: "stat-2", value: "300+", label: "Workshops/Month", icon: "lucide:building-2", tone: "pink" },
    { id: "stat-3", value: "130+", label: "Countries", icon: "lucide:globe", tone: "blue" },
  ],
};

export async function getReferenceBooksHeroData(): Promise<ResourcePageData> {
  const page = await getReferenceBooksPage();
  if (!page) return DEFAULT_REFERENCE_BOOKS_HERO;

  const hero = asObj(page.heroJson);
  const enrolled = asObj(hero.enrolled);
  const avatars = Array.isArray(enrolled.avatars)
    ? (enrolled.avatars as string[]).filter((a) => typeof a === "string" && a)
    : DEFAULT_REFERENCE_BOOKS_HERO.enrolled.avatars;
  const features = Array.isArray(hero.features)
    ? (hero.features as { id?: string; label?: string }[])
        .filter((f) => f && typeof f.label === "string")
        .map((f, i) => ({ id: f.id || `feature-${i}`, label: f.label as string }))
    : DEFAULT_REFERENCE_BOOKS_HERO.features;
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
    : DEFAULT_REFERENCE_BOOKS_HERO.stats;

  const primary = asObj(hero.primaryCta);
  const secondary = asObj(hero.secondaryCta);

  return {
    resource: {
      id: "reference-books",
      slug: "reference-books",
      label: "Reference Books",
      description: str(hero, "subtext", DEFAULT_REFERENCE_BOOKS_HERO.resource.description),
    },
    breadcrumbs: [
      { id: "home", label: "Home", href: "/", isHome: true },
      { id: "resources", label: "Resources", href: "/resources" },
      { id: "current", label: "Reference Books" },
    ],
    heading: str(hero, "heading", DEFAULT_REFERENCE_BOOKS_HERO.heading),
    subtext: str(hero, "subtext", DEFAULT_REFERENCE_BOOKS_HERO.subtext),
    enrolled: {
      avatars,
      label: str(enrolled, "label", DEFAULT_REFERENCE_BOOKS_HERO.enrolled.label),
    },
    features: features.length > 0 ? features : DEFAULT_REFERENCE_BOOKS_HERO.features,
    primaryCta: {
      label: str(primary, "label", DEFAULT_REFERENCE_BOOKS_HERO.primaryCta.label),
      href: resolveHeroCtaHref(str(primary, "href"), str(primary, "label"), "#resources"),
    },
    secondaryCta: {
      label: str(secondary, "label", DEFAULT_REFERENCE_BOOKS_HERO.secondaryCta?.label ?? "Contact Learning Advisor"),
      href: resolveHeroCtaHref(str(secondary, "href"), str(secondary, "label"), "#resources"),
    },
    heroImage: str(hero, "heroImage", DEFAULT_REFERENCE_BOOKS_HERO.heroImage),
    heroImageAlt: str(hero, "heroImageAlt", DEFAULT_REFERENCE_BOOKS_HERO.heroImageAlt),
    stats: stats.length > 0 ? stats : DEFAULT_REFERENCE_BOOKS_HERO.stats,
  };
}

export async function getReferenceBooksListingData(): Promise<ReferenceBooksListingData> {
  const [page, categories, books] = await Promise.all([
    getReferenceBooksPage(),
    getBackendJson<BackendCategory[]>("/resources/reference-books/categories"),
    getBackendJsonList<BackendBook>("/resources/reference-books"),
  ]);

  const explorer = asObj(page?.explorerJson);
  const cta = asObj(page?.ctaJson);

  const cards = (books?.items ?? []).map(mapBook);
  const cats = categories ?? [];

  const categoryItems: ReferenceBookCategoryFilter[] = cats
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
      eyebrow: str(explorer, "eyebrow", "Explore Collection"),
      heading: str(explorer, "heading", "Curated Reference Books"),
      description: str(
        explorer,
        "description",
        "Browse our selection of reference books and study material to elevate your career."
      ),
      gridLabel: str(explorer, "gridLabel", "Books"),
    },
    categories: categoryItems,
    cards,
    cta: {
      eyebrow: str(cta, "eyebrow", "Need Guidance?"),
      heading: str(cta, "heading", "Talk to Our Learning Advisors for Recommendations"),
      ctaLabel: str(cta, "ctaLabel", "Book Free Consultation"),
      ctaHref: str(cta, "ctaHref", "/contact-us"),
      image: str(cta, "image", "/hero-slide-4.webp"),
      imageAlt: str(cta, "imageAlt", "Empiric Learning Advisors"),
    },
    seo: page?.seo ?? null,
    comingSoon: parseComingSoon(page?.comingSoonJson),
  };
}
