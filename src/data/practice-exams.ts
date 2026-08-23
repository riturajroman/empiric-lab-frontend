/**
 * Practice exams listing + detail data — fully backend-driven
 * (PracticeExamsPage + PracticeExamCategory + PracticeExam rows).
 * No marketing hardcodes: empty/minimal structural fallbacks only when the
 * API is down, matching the interview-questions / webinars CMS pattern.
 */
import { getBackendJson, getBackendJsonList } from "@/lib/backend-content";
import { resolveHeroCtaHref } from "@/lib/contact-href";
import { parseComingSoon } from "@/lib/resource-coming-soon";
import type { PublicSeoMeta } from "@/lib/seo";
import { paragraphsToHtml } from "@/components/ui/CmsRichHtml";
import type {
  PracticeExamBenefit,
  PracticeExamCard,
  PracticeExamCategoryFilter,
  PracticeExamDetail,
  PracticeExamsListingData,
  PracticeTestQuestion,
  PracticeTestSeries,
} from "@/types/practice-exams";
import type { ResourcePageData } from "@/types/resource";
import type { PageHeroStat } from "@/types/page-hero";
import { getToneClasses } from "@/data/interview-questions";

export { getToneClasses };

type BackendPage = {
  id: string;
  heroJson?: Record<string, unknown> | null;
  benefitsJson?: Record<string, unknown> | null;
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

type BackendQuestion = {
  id: string;
  prompt: string;
  optionsJson?: { id: string; label: string }[] | unknown;
  correctOptionId: string;
  explanation?: string | null;
  order?: number;
};

type BackendSeries = {
  id: string;
  title: string;
  rating?: number | string | null;
  enrolledLabel?: string | null;
  durationMins?: number | null;
  language?: string | null;
  questions?: BackendQuestion[];
};

type BackendExam = {
  id: string;
  slug: string;
  title: string;
  categoryId?: string | null;
  categoryLabel?: string | null;
  category?: BackendCategory | null;
  durationMinutes?: number | null;
  questionCount?: number;
  description?: string | null;
  heroImageUrl?: string | null;
  heroImageAlt?: string | null;
  iconKey?: string | null;
  tone?: string | null;
  overviewJson?: { heading?: string; paragraphs?: string[] } | null;
  formatJson?: {
    html?: string;
    heading?: string;
    intro?: string;
    breakdownHeading?: string;
    breakdownIntro?: string[] | string;
    breakdownIntroHtml?: string;
    rows?: { section?: string; percentage?: string }[];
  } | null;
  faqsJson?: { id?: string; question?: string; answer?: string }[] | null;
  series?: BackendSeries[];
  seo?: PublicSeoMeta | null;
};

function asObj(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Normalize formatJson → single TipTap HTML (migrates legacy structured fields). */
function formatJsonToHtml(raw: unknown): string {
  if (typeof raw === "string") {
    if (!raw.trim()) return "";
    return /<\/?[a-z][\s\S]*>/i.test(raw) ? raw : paragraphsToHtml([raw]);
  }
  const format = asObj(raw);
  if (typeof format.html === "string" && format.html.trim()) return format.html as string;

  const parts: string[] = [];
  if (typeof format.heading === "string" && format.heading) {
    parts.push(`<h2>${escapeHtml(format.heading)}</h2>`);
  }
  if (typeof format.intro === "string" && format.intro) {
    parts.push(/<\/?[a-z][\s\S]*>/i.test(format.intro) ? format.intro : paragraphsToHtml([format.intro]));
  }
  if (typeof format.breakdownHeading === "string" && format.breakdownHeading) {
    parts.push(`<h3>${escapeHtml(format.breakdownHeading)}</h3>`);
  }
  if (typeof format.breakdownIntroHtml === "string" && format.breakdownIntroHtml) {
    parts.push(format.breakdownIntroHtml);
  } else if (Array.isArray(format.breakdownIntro)) {
    parts.push(paragraphsToHtml(format.breakdownIntro.filter((p): p is string => typeof p === "string")));
  } else if (typeof format.breakdownIntro === "string" && format.breakdownIntro) {
    parts.push(
      /<\/?[a-z][\s\S]*>/i.test(format.breakdownIntro)
        ? format.breakdownIntro
        : paragraphsToHtml([format.breakdownIntro]),
    );
  }
  if (Array.isArray(format.rows) && format.rows.length) {
    const rows = format.rows
      .filter((r): r is { section?: string; percentage?: string } => !!r && typeof r === "object")
      .filter((r) => typeof r.section === "string" && r.section);
    if (rows.length) {
      parts.push(
        `<table><thead><tr><th>Exam Section</th><th>Percentage of the Exam</th></tr></thead><tbody>${rows
          .map(
            (r) =>
              `<tr><td>${escapeHtml(r.section || "")}</td><td>${escapeHtml(typeof r.percentage === "string" ? r.percentage : "")}</td></tr>`,
          )
          .join("")}</tbody></table>`,
      );
    }
  }
  return parts.join("");
}

function str(obj: Record<string, unknown>, key: string, fallback = ""): string {
  const v = obj[key];
  return typeof v === "string" && v ? v : fallback;
}

function durationLabel(minutes?: number | null): string {
  if (!minutes || minutes <= 0) return "";
  return `${minutes} mins`;
}

function mapOptions(raw: unknown): { id: string; label: string }[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((o): o is Record<string, unknown> => !!o && typeof o === "object")
    .map((o, i) => ({
      id: typeof o.id === "string" ? o.id : `opt-${i}`,
      label: typeof o.label === "string" ? o.label : "",
    }))
    .filter((o) => o.label);
}

function mapSeries(series: BackendSeries[], fallbackDuration?: number | null): PracticeTestSeries[] {
  return series.map((s) => {
    const questions: PracticeTestQuestion[] = (s.questions ?? []).map((q) => ({
      id: q.id,
      prompt: q.prompt,
      options: mapOptions(q.optionsJson),
      correctOptionId: q.correctOptionId,
      explanation: q.explanation ?? undefined,
    }));
    const rating =
      s.rating == null || s.rating === ""
        ? ""
        : typeof s.rating === "number"
          ? s.rating.toFixed(1)
          : String(s.rating);
    return {
      id: s.id,
      title: s.title,
      rating,
      enrolled: s.enrolledLabel ?? "",
      questionCount: questions.length,
      durationMins: s.durationMins && s.durationMins > 0 ? s.durationMins : (fallbackDuration && fallbackDuration > 0 ? fallbackDuration : Math.max(questions.length, 1)),
      language: s.language ?? "",
      questions,
    };
  });
}

function mapCard(exam: BackendExam): PracticeExamCard {
  const category = exam.category;
  const series = Array.isArray(exam.series) ? exam.series : [];
  const seriesQuestionCount = series.reduce(
    (acc, s) => acc + (Array.isArray(s.questions) ? s.questions.length : 0),
    0,
  );
  const questionCount = seriesQuestionCount > 0 ? seriesQuestionCount : (exam.questionCount ?? 0);
  return {
    id: exam.id,
    slug: exam.slug,
    title: exam.title,
    categoryId: category?.id ?? exam.categoryId ?? "uncategorized",
    categoryLabel: category?.label ?? exam.categoryLabel ?? "",
    duration: durationLabel(exam.durationMinutes),
    questionCount,
    href: `/resources/practice-exams/${exam.slug}`,
    icon: exam.iconKey || category?.iconKey || "lucide:layers",
    tone: exam.tone || category?.tone || "blue",
  };
}

export async function getPracticeExamsPage(): Promise<BackendPage | null> {
  return getBackendJson<BackendPage>("/resources/practice-exams/page");
}

const DEFAULT_PRACTICE_EXAMS_HERO: ResourcePageData = {
  resource: {
    id: "practice-exams",
    slug: "practice-exams",
    label: "Practice Exams",
    description: "Prepare for your certification exams with practice tests and timed simulations.",
  },
  breadcrumbs: [
    { id: "home", label: "Home", href: "/", isHome: true },
    { id: "resources", label: "Resources", href: "/resources" },
    { id: "current", label: "Practice Exams" },
  ],
  heading: "Certification Practice Exams & Mock Tests",
  subtext: "Prepare for your certification exams with practice questions, simulated time limits, and explanations.",
  enrolled: {
    avatars: ["/user1.jpg", "/user2.jpg", "/user3.jpg", "/user4.jpg", "/user5.jpg"],
    label: "144,000+ Learners",
  },
  features: [
    { id: "simulated", label: "Simulated exam conditions with real time limits." },
    { id: "explanations", label: "Detailed question breakdowns and rationale." },
    { id: "updated", label: "Updated regularly to align with latest exam versions." },
  ],
  primaryCta: {
    label: "Explore Exams",
    href: "#resources",
  },
  secondaryCta: {
    label: "Contact Learning Advisor",
    href: "/contact-us",
  },
  heroImage: "/images/course-detail/hero-course-inner.webp",
  heroImageAlt: "Practice Exams at Empiric",
  stats: [
    { id: "stat-0", value: "500K+", label: "Professional Enrolled", icon: "lucide:user", tone: "green" },
    { id: "stat-1", value: "150+", label: "Global Trainers", icon: "lucide:users", tone: "amber" },
    { id: "stat-2", value: "300+", label: "Workshops/Month", icon: "lucide:building-2", tone: "pink" },
    { id: "stat-3", value: "130+", label: "Countries", icon: "lucide:globe", tone: "blue" },
  ],
};

export async function getPracticeExamsHeroData(): Promise<ResourcePageData> {
  const page = await getPracticeExamsPage();
  if (!page) return DEFAULT_PRACTICE_EXAMS_HERO;

  const hero = asObj(page.heroJson);
  const enrolled = asObj(hero.enrolled);
  const avatars = Array.isArray(enrolled.avatars)
    ? (enrolled.avatars as string[]).filter((a) => typeof a === "string" && a)
    : DEFAULT_PRACTICE_EXAMS_HERO.enrolled.avatars;
  const features = Array.isArray(hero.features)
    ? (hero.features as { id?: string; label?: string }[])
        .filter((f) => f && typeof f.label === "string")
        .map((f, i) => ({ id: f.id || `feature-${i}`, label: f.label as string }))
    : DEFAULT_PRACTICE_EXAMS_HERO.features;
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
    : DEFAULT_PRACTICE_EXAMS_HERO.stats;

  const primary = asObj(hero.primaryCta);
  const secondary = asObj(hero.secondaryCta);

  return {
    resource: {
      id: "practice-exams",
      slug: "practice-exams",
      label: "Practice Exams",
      description: str(hero, "subtext", DEFAULT_PRACTICE_EXAMS_HERO.resource.description),
    },
    breadcrumbs: [
      { id: "home", label: "Home", href: "/", isHome: true },
      { id: "resources", label: "Resources", href: "/resources" },
      { id: "current", label: "Practice Exams" },
    ],
    heading: str(hero, "heading", DEFAULT_PRACTICE_EXAMS_HERO.heading),
    subtext: str(hero, "subtext", DEFAULT_PRACTICE_EXAMS_HERO.subtext),
    enrolled: {
      avatars,
      label: str(enrolled, "label", DEFAULT_PRACTICE_EXAMS_HERO.enrolled.label),
    },
    features: features.length > 0 ? features : DEFAULT_PRACTICE_EXAMS_HERO.features,
    primaryCta: {
      label: str(primary, "label", DEFAULT_PRACTICE_EXAMS_HERO.primaryCta.label),
      href: resolveHeroCtaHref(str(primary, "href"), str(primary, "label"), "#resources"),
    },
    secondaryCta: {
      label: str(secondary, "label", DEFAULT_PRACTICE_EXAMS_HERO.secondaryCta?.label ?? "Contact Learning Advisor"),
      href: resolveHeroCtaHref(str(secondary, "href"), str(secondary, "label"), "#resources"),
    },
    heroImage: str(hero, "heroImage", DEFAULT_PRACTICE_EXAMS_HERO.heroImage),
    heroImageAlt: str(hero, "heroImageAlt", DEFAULT_PRACTICE_EXAMS_HERO.heroImageAlt),
    stats: stats.length > 0 ? stats : DEFAULT_PRACTICE_EXAMS_HERO.stats,
  };
}

async function getAllExams(): Promise<BackendExam[]> {
  const result = await getBackendJsonList<BackendExam>("/resources/practice-exams");
  return result?.items ?? [];
}

export async function getPracticeExamsListingData(): Promise<PracticeExamsListingData> {
  const [page, categories, exams] = await Promise.all([
    getPracticeExamsPage(),
    getBackendJson<BackendCategory[]>("/resources/practice-exams/categories"),
    getAllExams(),
  ]);

  const cards = exams.map(mapCard);
  const cats = categories ?? [];
  const benefitsRaw = asObj(page?.benefitsJson);
  const cta = asObj(page?.ctaJson);

  const benefits: PracticeExamBenefit[] = Array.isArray(benefitsRaw.items)
    ? (benefitsRaw.items as Record<string, unknown>[])
        .filter((i) => i && typeof i.title === "string")
        .map((i, idx) => ({
          id: typeof i.id === "string" ? i.id : `benefit-${idx}`,
          title: i.title as string,
          description: typeof i.description === "string" ? i.description : "",
          icon: typeof i.icon === "string" ? i.icon : "lucide:book-open",
        }))
    : [];

  const categoryItems: PracticeExamCategoryFilter[] = cats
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
    benefitsEyebrow: str(benefitsRaw, "eyebrow"),
    benefitsHeading: str(benefitsRaw, "heading"),
    benefits,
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

export async function getPracticeExamSlugs(): Promise<string[]> {
  const listing = await getPracticeExamsListingData();
  if (listing.comingSoon.enabled) return [];
  return listing.cards.map((e) => e.slug);
}

export async function getPracticeExamBySlug(slug: string): Promise<PracticeExamDetail | null> {
  const [exam, page] = await Promise.all([
    getBackendJson<BackendExam>(`/resources/practice-exams/${slug}`),
    getPracticeExamsPage(),
  ]);
  if (!exam || parseComingSoon(page?.comingSoonJson).enabled) return null;

  const card = mapCard(exam);
  const overview = exam.overviewJson ?? {};
  const cta = asObj(page?.ctaJson);
  const faqs = Array.isArray(exam.faqsJson) ? exam.faqsJson : [];

  return {
    ...card,
    description: exam.description ?? "",
    breadcrumbs: [
      { id: "home", label: "Home", href: "/", isHome: true },
      { id: "resources", label: "Resources", href: "/resources" },
      { id: "practice-exams", label: "Practice Exams", href: "/resources/practice-exams" },
      { id: "current", label: card.title },
    ],
    heroImage: exam.heroImageUrl ?? "",
    heroImageAlt: exam.heroImageAlt ?? "",
    overview: {
      heading: overview.heading ?? "",
      paragraphs: Array.isArray(overview.paragraphs) ? overview.paragraphs.filter((p) => typeof p === "string") : [],
    },
    series: mapSeries(exam.series ?? [], exam.durationMinutes),
    format: {
      html: formatJsonToHtml(exam.formatJson),
    },
    faqs: faqs
      .filter((f): f is { id?: string; question?: string; answer?: string } => !!f && typeof f === "object")
      .map((f, i) => ({
        id: typeof f.id === "string" ? f.id : `faq-${i}`,
        question: typeof f.question === "string" ? f.question : "",
        answer: typeof f.answer === "string" ? f.answer : "",
      }))
      .filter((f) => f.question),
    cta: {
      eyebrow: str(cta, "eyebrow"),
      heading: str(cta, "heading"),
      ctaLabel: str(cta, "ctaLabel"),
      ctaHref: str(cta, "ctaHref"),
      image: str(cta, "image"),
      imageAlt: str(cta, "imageAlt"),
    },
    seo: exam.seo ?? null,
  };
}
