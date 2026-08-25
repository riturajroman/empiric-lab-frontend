import type { PublicSeoMeta } from "@/lib/seo";
import type { ResourceComingSoon } from "@/lib/resource-coming-soon";

export type ReferenceBookCardItem = {
  id: string;
  slug: string;
  title: string;
  image: string;
  imageAlt?: string;
  categoryId: string;
  categoryLabel: string;
};

export type ReferenceBookCategoryFilter = {
  id: string;
  slug: string;
  label: string;
  count: number;
  icon: string;
  iconUrl?: string | null;
  tone: string;
};

export type ReferenceBooksListingData = {
  explorer: {
    eyebrow: string;
    heading: string;
    description: string;
    gridLabel: string;
  };
  categories: ReferenceBookCategoryFilter[];
  cards: ReferenceBookCardItem[];
  cta: {
    eyebrow: string;
    heading: string;
    ctaLabel: string;
    ctaHref: string;
    image: string;
    imageAlt: string;
  };
  seo?: PublicSeoMeta | null;
  comingSoon: ResourceComingSoon;
};
