/**
 * Reference books / ebooks listing — fully backend-driven (page + categories + books).
 * No marketing hardcodes: empty/minimal structural fallbacks only when API is down.
 */
import { getBackendJson, getBackendJsonList } from "@/lib/backend-content";
import { resolveHeroCtaHref } from "@/lib/contact-href";
import { parseComingSoon } from "@/lib/resource-coming-soon";
import type { PublicSeoMeta } from "@/lib/seo";
import { getToneClasses } from "@/data/interview-questions";
import type {
  EbookCard,
  EbookCategoryFilter,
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
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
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

export async function getReferenceBooksPage(): Promise<BackendPage | null> {
  return getBackendJson<BackendPage>("/resources/reference-books/page");
}

export async function getReferenceBooksHeroData(): Promise<ResourcePageData | null> {
  const page = await getReferenceBooksPage();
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
        .map((s, i): PageHeroStat => ({
          id: typeof s.id === "string" ? s.id : `stat-${i}`,
          value: typeof s.value === "string" ? s.value : "",
          label: typeof s.label === "string" ? s.label : "",
          icon: typeof s.icon === "string" ? s.icon : "lucide:user",
          tone: (["green", "amber", "pink", "blue"].includes(String(s.tone))
            ? s.tone
            : "blue") as PageHeroStat["tone"],
        }))
    : [];

  const primary = asObj(hero.primaryCta);
  const secondary = asObj(hero.secondaryCta);

  return {
    resource: {
      id: "reference-books",
      slug: "reference-books",
      label: "Reference Books",
      description: str(hero, "subtext"),
    },
    breadcrumbs: [
      { id: "home", label: "Home", href: "/", isHome: true },
      { id: "resources", label: "Resources", href: "/resources" },
      { id: "current", label: "Reference Books" },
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

export async function getReferenceBooksListingData(): Promise<ReferenceBooksListingData> {
  const [page, categories, books] = await Promise.all([
    getReferenceBooksPage(),
    getBackendJson<BackendCategory[]>("/resources/reference-books/categories"),
    getBackendJsonList<BackendBook>("/resources/reference-books"),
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
