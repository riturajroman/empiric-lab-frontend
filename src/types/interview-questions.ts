import type { BreadcrumbItem } from "@/types/breadcrumb";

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
  icon: "layers" | "zap" | "refresh" | "rocket" | "git" | "briefcase" | "cloud";
  tone: InterviewCategoryTone;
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
  icon:
    | "layers"
    | "zap"
    | "refresh"
    | "rocket"
    | "git"
    | "briefcase"
    | "cloud"
    | "users"
    | "shield";
  tone: InterviewCategoryTone;
};

export type InterviewQaItem = {
  id: string;
  question: string;
  answer: string;
};

export type InterviewCoupon = {
  discountLabel: string;
  code: string;
  expiresLabel: string;
};

export type InterviewQuestionDetail = InterviewQuestionCard & {
  description: string;
  breadcrumbs: BreadcrumbItem[];
  heroImage: string;
  heroImageAlt: string;
  introduction: {
    heading: string;
    paragraphs: string[];
  };
  longDescription: {
    heading: string;
    subheading: string;
    preview: string;
    more: string;
  };
  qaTitle: string;
  beginner: InterviewQaItem[];
  advanced: InterviewQaItem[];
  coupon: InterviewCoupon;
};

export type InterviewQuestionsListingData = {
  categories: InterviewCategoryFilter[];
  cards: InterviewQuestionCard[];
};
