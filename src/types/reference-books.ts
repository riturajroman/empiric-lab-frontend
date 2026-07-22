import type { InterviewCategoryTone } from "@/types/interview-questions";

export type EbookCard = {
  id: string;
  slug: string;
  title: string;
  description: string;
  categoryId: string;
  categoryLabel: string;
  pages: string;
  format: string;
  image: string;
  icon:
    | "layers"
    | "zap"
    | "refresh"
    | "rocket"
    | "git"
    | "briefcase"
    | "cloud"
    | "book";
  tone: InterviewCategoryTone;
};

export type EbookCategoryFilter = {
  id: string;
  slug: string;
  label: string;
  count: number;
  icon: "layers" | "zap" | "refresh" | "rocket" | "git" | "briefcase" | "cloud";
  tone: InterviewCategoryTone;
};

export type ReferenceBooksListingData = {
  categories: EbookCategoryFilter[];
  cards: EbookCard[];
  webinarsHeading: string;
  webinarsSubtext: string;
  cta: {
    eyebrow: string;
    heading: string;
    ctaLabel: string;
    ctaHref: string;
  };
};
