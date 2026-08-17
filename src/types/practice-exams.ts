import type { BreadcrumbItem } from "@/types/breadcrumb";
import type { PublicSeoMeta } from "@/lib/seo";
import type { ResourceComingSoon } from "@/lib/resource-coming-soon";
import type { CounsellingCtaData } from "@/components/shared/CounsellingCtaBanner";
import type { InterviewCategoryTone } from "@/types/interview-questions";

export type PracticeExamBenefit = {
  id: string;
  title: string;
  description: string;
  /** Iconify / legacy icon key from backend (e.g. `lucide:book-open`). */
  icon: string;
};

export type PracticeExamCard = {
  id: string;
  slug: string;
  title: string;
  categoryId: string;
  categoryLabel: string;
  duration: string;
  questionCount: number;
  href: string;
  /** Iconify / legacy icon key from backend (e.g. `lucide:zap`). */
  icon: string;
  tone: InterviewCategoryTone | string;
};

export type PracticeExamCategoryFilter = {
  id: string;
  slug: string;
  label: string;
  count: number;
  icon: string;
  iconUrl?: string | null;
  tone: InterviewCategoryTone | string;
};

export type PracticeExamsListingData = {
  categories: PracticeExamCategoryFilter[];
  cards: PracticeExamCard[];
  benefitsEyebrow: string;
  benefitsHeading: string;
  benefits: PracticeExamBenefit[];
  cta: {
    eyebrow: string;
    heading: string;
    ctaLabel: string;
    ctaHref: string;
    image?: string;
    imageAlt?: string;
  };
  seo?: PublicSeoMeta | null;
  comingSoon: ResourceComingSoon;
};

export type PracticeTestQuestion = {
  id: string;
  prompt: string;
  options: { id: string; label: string }[];
  correctOptionId: string;
  explanation?: string;
};

export type PracticeTestSeries = {
  id: string;
  title: string;
  rating: string;
  enrolled: string;
  questionCount: number;
  durationMins: number;
  language: string;
  questions: PracticeTestQuestion[];
};

export type PracticeExamOverview = {
  heading: string;
  paragraphs: string[];
};

export type PracticeExamFormat = {
  /** Single TipTap HTML body for the entire Exam format section. */
  html: string;
};

export type PracticeExamFaq = {
  id: string;
  question: string;
  answer: string;
};

export type PracticeExamDetail = PracticeExamCard & {
  description: string;
  breadcrumbs: BreadcrumbItem[];
  heroImage: string;
  heroImageAlt: string;
  overview: PracticeExamOverview;
  series: PracticeTestSeries[];
  format: PracticeExamFormat;
  faqs: PracticeExamFaq[];
  cta?: Partial<CounsellingCtaData> | null;
  seo?: PublicSeoMeta | null;
};
