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

/** Course row inside the header All Courses mega menu. */
export type MegaMenuCourse = {
  id: string;
  slug: string;
  title: string;
  href: string;
  duration: string;
};

/** Category column + its live courses for the mega menu. */
export type MegaMenuCategory = {
  id: string;
  slug: string;
  label: string;
  description: string;
  href: string;
  courseCount: number;
  courses: MegaMenuCourse[];
};

export type CoursesMegaMenuData = {
  categories: MegaMenuCategory[];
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

export type CategoryLeadData = {
  heading: string;
  stats: {
    id: string;
    icon: string;
    value?: string;
    label?: string;
  }[];
};

export type CategoryPageData = PageHeroData & {
  category: CategoryMeta;
  mentorshipCta: CategoryMentorshipCtaData;
  lead: CategoryLeadData;
  seo?: {
    title?: string | null;
    description?: string | null;
    keywordsJson?: unknown;
    canonicalUrl?: string | null;
    robotsIndex?: boolean | null;
    robotsFollow?: boolean | null;
    ogTitle?: string | null;
    ogDescription?: string | null;
    ogImageUrl?: string | null;
    ogType?: string | null;
    twitterCard?: string | null;
    twitterTitle?: string | null;
    twitterDescription?: string | null;
    twitterImageUrl?: string | null;
    structuredDataType?: string | null;
    structuredDataJson?: Record<string, unknown> | null;
  } | null;
};
