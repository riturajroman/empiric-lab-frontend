import type { PageHeroData } from "@/types/page-hero";

/** Re-export shared hero piece types under category names for existing data code. */
export type {
  PageHeroFeature as CategoryFeature,
  PageHeroCta as CategoryCta,
  PageHeroSocialProof as CategoryEnrolled,
  PageHeroStat as CategoryStat,
} from "@/types/page-hero";

export type CategoryMeta = {
  id: string;
  slug: string;
  label: string;
  description: string;
};

export type CategoryMentorshipCtaData = {
  titleBefore: string;
  titleHighlight: string;
  titleAfter: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  imageAlt: string;
};

export type CategoryPageData = PageHeroData & {
  category: CategoryMeta;
  mentorshipCta: CategoryMentorshipCtaData;
};
