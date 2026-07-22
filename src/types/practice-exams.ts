import type { BreadcrumbItem } from "@/types/breadcrumb";
import type { InterviewCategoryTone } from "@/types/interview-questions";
import type { InterviewCoupon } from "@/types/interview-questions";

export type PracticeExamBenefit = {
  id: string;
  title: string;
  description: string;
  icon: "book" | "filePlus" | "gem" | "percent" | "user" | "coins";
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

export type PracticeExamCategoryFilter = {
  id: string;
  slug: string;
  label: string;
  count: number;
  icon: "layers" | "zap" | "refresh" | "rocket" | "git" | "briefcase" | "cloud";
  tone: InterviewCategoryTone;
};

export type PracticeExamsListingData = {
  categories: PracticeExamCategoryFilter[];
  cards: PracticeExamCard[];
  benefits: PracticeExamBenefit[];
};

export type PracticeTestQuestion = {
  id: string;
  prompt: string;
  options: { id: string; label: string }[];
  correctOptionId: string;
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
  heading: string;
  intro: string;
  breakdownHeading: string;
  breakdownIntro: string[];
  rows: { section: string; percentage: string }[];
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
  benefits: PracticeExamBenefit[];
  overview: PracticeExamOverview;
  series: PracticeTestSeries[];
  format: PracticeExamFormat;
  faqs: PracticeExamFaq[];
  coupon: InterviewCoupon;
};
