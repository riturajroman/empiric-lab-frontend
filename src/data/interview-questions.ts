/**
 * Interview questions listing + detail data — fully backend-driven
 * (InterviewQuestionsPage + InterviewQuestionCategory + InterviewGuide rows).
 * No marketing hardcodes: empty/minimal structural fallbacks only when the
 * API is down, matching the reference-books / meetups CMS pattern.
 */
import { getBackendJson, getBackendJsonList } from "@/lib/backend-content";
import { resolveHeroCtaHref } from "@/lib/contact-href";
import { parseComingSoon } from "@/lib/resource-coming-soon";
import type { PublicSeoMeta } from "@/lib/seo";
import { paragraphsToHtml } from "@/components/ui/CmsRichHtml";
import type {
  InterviewCategoryFilter,
  InterviewQuestionCard,
  InterviewQuestionDetail,
  InterviewQuestionsListingData,
} from "@/types/interview-questions";
import type { ResourcePageData } from "@/types/resource";
import type { PageHeroStat } from "@/types/page-hero";

type BackendPage = {
  id: string;
  heroJson?: Record<string, unknown> | null;
  ctaJson?: Record<string, unknown> | null;
  comingSoonJson?: unknown;
  seo?: PublicSeoMeta | null;
};

type BackendCategory = {
  id: string;
  slug: string;
  label: string;
  iconKey?: string | null;
  tone?: string | null;
};

type BackendQaItem = { id: string; question: string; answer: string; level: string };

type BackendGuide = {
  id: string;
  slug: string;
  title: string;
  categoryId?: string | null;
  categoryLabel?: string | null;
  category?: BackendCategory | null;
  description?: string | null;
  readTime?: string | null;
  questionCount?: number;
  heroImageUrl?: string | null;
  heroImageAlt?: string | null;
  iconKey?: string | null;
  tone?: string | null;
  introductionJson?: {
    heading?: string;
    html?: string;
    paragraphs?: string[];
    beginnerHeading?: string;
    advancedHeading?: string;
    viewMoreLabel?: string;
  } | null;
  longDescriptionJson?: {
    heading?: string;
    subheading?: string;
    preview?: string;
    more?: string;
  } | null;
  beginner?: BackendQaItem[];
  advanced?: BackendQaItem[];
};

function asObj(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function str(obj: Record<string, unknown>, key: string, fallback = ""): string {
  const v = obj[key];
  return typeof v === "string" && v ? v : fallback;
}

function mapCard(guide: BackendGuide): InterviewQuestionCard {
  const category = guide.category;
  const qaCount =
    Array.isArray(guide.beginner) || Array.isArray(guide.advanced)
      ? (guide.beginner?.length ?? 0) + (guide.advanced?.length ?? 0)
      : (guide.questionCount ?? 0);
  return {
    id: guide.id,
    slug: guide.slug,
    title: guide.title,
    categoryId: category?.id ?? guide.categoryId ?? "uncategorized",
    categoryLabel: category?.label ?? guide.categoryLabel ?? "",
    readTime: guide.readTime ?? "",
    questionCount: qaCount,
    href: `/resources/interview-questions/${guide.slug}`,
    icon: guide.iconKey || category?.iconKey || "lucide:layers",
    tone: guide.tone || category?.tone || "blue",
  };
}

export async function getInterviewQuestionsPage(): Promise<BackendPage | null> {
  return getBackendJson<BackendPage>("/resources/interview-questions/page");
}

export async function getInterviewQuestionsHeroData(): Promise<ResourcePageData | null> {
  const page = await getInterviewQuestionsPage();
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
      id: "interview-questions",
      slug: "interview-questions",
      label: "Interview Questions",
      description: str(hero, "subtext"),
    },
    breadcrumbs: [
      { id: "home", label: "Home", href: "/", isHome: true },
      { id: "resources", label: "Resources", href: "/resources" },
      { id: "current", label: "Interview Questions" },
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

export async function getInterviewQuestionsListingData(): Promise<InterviewQuestionsListingData> {
  const [page, categories, guides] = await Promise.all([
    getInterviewQuestionsPage(),
    getBackendJson<BackendCategory[]>("/resources/interview-questions/categories"),
    getBackendJsonList<BackendGuide>("/resources/interview-questions"),
  ]);

  const cards = (guides?.items ?? []).map(mapCard);
  const cats = categories ?? [];
  const cta = asObj(page?.ctaJson);

  const categoryItems: InterviewCategoryFilter[] = cats
    .map((cat) => ({
      id: cat.id,
      slug: cat.slug,
      label: cat.label,
      count: cards.filter((c) => c.categoryId === cat.id).length,
      icon: cat.iconKey || "lucide:layers",
      tone: cat.tone || "blue",
    }))
    .filter((c) => c.count > 0);

  return {
    categories: [
      {
        id: "all",
        slug: "all",
        label: "All Categories",
        count: cards.length,
        icon: "lucide:layers",
        tone: "blue",
      },
      ...categoryItems,
    ],
    cards,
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

export async function getInterviewQuestionSlugs(): Promise<string[]> {
  const listing = await getInterviewQuestionsListingData();
  if (listing.comingSoon.enabled) return [];
  return listing.cards.map((g) => g.slug);
}

export async function getInterviewQuestionBySlug(
  slug: string,
): Promise<InterviewQuestionDetail | null> {
  const [guide, page] = await Promise.all([
    getBackendJson<BackendGuide>(`/resources/interview-questions/${slug}`),
    getInterviewQuestionsPage(),
  ]);
  if (!guide || parseComingSoon(page?.comingSoonJson).enabled) return null;

  const card = mapCard(guide);
  const intro = guide.introductionJson ?? {};
  const long = guide.longDescriptionJson ?? {};
  const cta = asObj(page?.ctaJson);

  const introHtml =
    typeof intro.html === "string" && intro.html.trim()
      ? intro.html
      : paragraphsToHtml(Array.isArray(intro.paragraphs) ? intro.paragraphs : []);

  const beginner = (guide.beginner ?? []).map((q) => ({ id: q.id, question: q.question, answer: q.answer }));
  const advanced = (guide.advanced ?? []).map((q) => ({ id: q.id, question: q.question, answer: q.answer }));
  const totalCount = beginner.length + advanced.length > 0 ? beginner.length + advanced.length : card.questionCount;

  return {
    ...card,
    questionCount: totalCount,
    description: guide.description ?? "",
    breadcrumbs: [
      { id: "home", label: "Home", href: "/", isHome: true },
      { id: "resources", label: "Resources", href: "/resources" },
      {
        id: "interview-questions",
        label: "Interview Questions",
        href: "/resources/interview-questions",
      },
      { id: "current", label: card.title },
    ],
    heroImage: guide.heroImageUrl ?? "",
    heroImageAlt: guide.heroImageAlt ?? "",
    introduction: {
      heading: intro.heading ?? "",
      html: introHtml,
    },
    longDescription: {
      heading: long.heading ?? "",
      subheading: long.subheading ?? "",
      preview: long.preview ?? "",
      more: long.more ?? "",
    },
    qaTitle: card.title,
    qaSection: {
      beginnerHeading: intro.beginnerHeading?.trim() || "Beginner",
      advancedHeading: intro.advancedHeading?.trim() || "Advanced",
      viewMoreLabel: intro.viewMoreLabel?.trim() || "View all questions",
    },
    beginner,
    advanced,
    cta: {
      eyebrow: str(cta, "eyebrow"),
      heading: str(cta, "heading"),
      ctaLabel: str(cta, "ctaLabel"),
      ctaHref: str(cta, "ctaHref"),
      image: str(cta, "image"),
      imageAlt: str(cta, "imageAlt"),
    },
    seo: (guide as unknown as { seo?: PublicSeoMeta | null }).seo ?? null,
  };
}

export function getToneClasses(tone: string) {
  const map: Record<
    string,
    { accent: string; soft: string; iconBg: string; label: string; arrow: string }
  > = {
    blue: {
      accent: "#1D59AB",
      soft: "rgba(29,89,171,0.08)",
      iconBg: "#1D59AB",
      label: "text-[#1D59AB]",
      arrow: "bg-[#E8F1FC] text-[#1D59AB] group-hover:bg-[#1D59AB] group-hover:text-white",
    },
    navy: {
      accent: "#00438E",
      soft: "rgba(0,67,142,0.08)",
      iconBg: "#00438E",
      label: "text-[#00438E]",
      arrow: "bg-[#E6EEF8] text-[#00438E] group-hover:bg-[#00438E] group-hover:text-white",
    },
    sky: {
      accent: "#3B77C9",
      soft: "rgba(59,119,201,0.1)",
      iconBg: "#3B77C9",
      label: "text-[#3B77C9]",
      arrow: "bg-[#EAF2FB] text-[#3B77C9] group-hover:bg-[#3B77C9] group-hover:text-white",
    },
    orange: {
      accent: "#EA4E1A",
      soft: "rgba(234,78,26,0.08)",
      iconBg: "#EA4E1A",
      label: "text-[#EA4E1A]",
      arrow: "bg-[#FFF1EB] text-[#EA4E1A] group-hover:bg-[#EA4E1A] group-hover:text-white",
    },
    teal: {
      accent: "#0B7A75",
      soft: "rgba(11,122,117,0.08)",
      iconBg: "#0B7A75",
      label: "text-[#0B7A75]",
      arrow: "bg-[#E6F5F4] text-[#0B7A75] group-hover:bg-[#0B7A75] group-hover:text-white",
    },
    slate: {
      accent: "#334155",
      soft: "rgba(51,65,85,0.08)",
      iconBg: "#334155",
      label: "text-[#334155]",
      arrow: "bg-[#F1F5F9] text-[#334155] group-hover:bg-[#334155] group-hover:text-white",
    },
  };

  const key = (tone || "blue").trim();
  if (map[key]) return map[key];
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(key)) {
    const accent =
      key.length === 4
        ? `#${key[1]}${key[1]}${key[2]}${key[2]}${key[3]}${key[3]}`
        : key;
    const raw = accent.slice(1);
    const n = Number.parseInt(raw, 16);
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    return {
      accent,
      soft: `rgba(${r},${g},${b},0.08)`,
      iconBg: accent,
      label: "text-slate-700",
      arrow: "bg-slate-100 text-slate-700 group-hover:bg-slate-700 group-hover:text-white",
    };
  }
  return map.blue;
}
