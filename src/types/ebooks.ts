import type { PublicSeoMeta } from "@/lib/seo";
import type { ResourceComingSoon } from "@/lib/resource-coming-soon";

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
  imageAlt?: string;
  fileUrl?: string | null;
  /** PDF pack emailed on download (up to 10). */
  ebookPdfs?: { id: string; url: string; label: string }[];
  /** Uploaded icon image URL (optional override). */
  iconUrl?: string | null;
  /** Iconify / legacy icon key from backend. */
  icon: string;
  /** Named tone id or `#hex` color from backend. */
  tone: string;
};

export type EbookCategoryFilter = {
  id: string;
  slug: string;
  label: string;
  count: number;
  icon: string;
  iconUrl?: string | null;
  tone: string;
};

export type EbooksListingData = {
  explorer: {
    eyebrow: string;
    heading: string;
    description: string;
    gridLabel: string;
  };
  categories: EbookCategoryFilter[];
  cards: EbookCard[];
  webinarsHeading: string;
  webinarsSubtext: string;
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

/** Alias for backward compatibility if needed */
export type FreeEbooksListingData = EbooksListingData;
