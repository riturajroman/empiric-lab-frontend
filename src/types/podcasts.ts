import type { PublicSeoMeta } from "@/lib/seo";
import type { ResourceComingSoon } from "@/lib/resource-coming-soon";
import type { CounsellingCtaData } from "@/components/shared/CounsellingCtaBanner";

export type PodcastItem = {
  id: string;
  slug: string;
  title: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  order: number;
  kind: "audio" | "video";
  guestName?: string | null;
  durationLabel?: string | null;
  episodeLabel?: string | null;
  description?: string | null;
  summary?: string | null;
  mediaId?: string | null;
  mediaUrl?: string | null;
  embedUrl?: string | null;
  coverMediaId?: string | null;
  coverImageUrl?: string | null;
  heroMediaId?: string | null;
  heroImageUrl?: string | null;
  featured?: boolean;
  categoryId?: string | null;
  categoryLabel?: string | null;
  categorySlug?: string | null;
  tone?: string | null;
  iconKey?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PodcastCategoryFilter = {
  id: string;
  slug: string;
  label: string;
  count: number;
  icon: string;
  iconUrl?: string | null;
  tone: string;
};

export type PodcastsListingData = {
  explorer: {
    eyebrow: string;
    heading: string;
    description: string;
    searchPlaceholder?: string;
  };
  categories: PodcastCategoryFilter[];
  podcasts: PodcastItem[];
  cta: CounsellingCtaData;
  comingSoon: ResourceComingSoon;
  seo?: PublicSeoMeta | null;
};
