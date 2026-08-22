import type { BreadcrumbItem } from "@/types/breadcrumb";
import type { PublicSeoMeta } from "@/lib/seo";
import type { ResourceComingSoon } from "@/lib/resource-coming-soon";
import type { CounsellingCtaData } from "@/components/shared/CounsellingCtaBanner";

export type InterviewCategoryTone =
  | "blue"
  | "navy"
  | "sky"
  | "orange"
  | "teal"
  | "slate";

export type InterviewCategoryFilter = {
  id: string;
  slug: string;
  label: string;
  count: number;
  icon: string;
  iconUrl?: string | null;
  tone: InterviewCategoryTone | string;
};

export type InterviewQuestionCard = {
  id: string;
  slug: string;
  title: string;
  categoryId: string;
  categoryLabel: string;
  readTime: string;
  questionCount: number;
  href: string;
  /** Iconify / legacy icon key from backend (e.g. `lucide:zap`). */
  icon: string;
  tone: InterviewCategoryTone | string;
};

export type InterviewQaItem = {
  id: string;
  question: string;
  /** Plain text or TipTap HTML. */
  answer: string;
};

export type InterviewQuestionDetail = InterviewQuestionCard & {
  description: string;
  breadcrumbs: BreadcrumbItem[];
  heroImage: string;
  heroImageAlt: string;
  introduction: {
    heading: string;
    /** TipTap HTML body (legacy paragraphs joined as HTML when migrating). */
    html: string;
  };
  longDescription: {
    heading: string;
    subheading: string;
    /** TipTap HTML — always visible. */
    preview: string;
    /** TipTap HTML — behind Read more. */
    more: string;
  };
  qaTitle: string;
  qaSection: {
    beginnerHeading: string;
    advancedHeading: string;
    viewMoreLabel: string;
  };
  beginner: InterviewQaItem[];
  advanced: InterviewQaItem[];
  cta?: Partial<CounsellingCtaData> | null;
  seo?: PublicSeoMeta | null;
};

export type InterviewQuestionsListingData = {
  categories: InterviewCategoryFilter[];
  cards: InterviewQuestionCard[];
  cta: Partial<CounsellingCtaData>;
  seo?: PublicSeoMeta | null;
  comingSoon: ResourceComingSoon;
};
