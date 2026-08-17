import type { ResourceListingCta } from "@/types/resources-shared";
import type { PublicSeoMeta } from "@/lib/seo";
import type { ResourceComingSoon } from "@/lib/resource-coming-soon";

export type PlacementWhyItem = {
  id: string;
  title: string;
  description: string;
  icon: string;
};

/** Placement success story — career outcome card. */
export type PlacementStory = {
  id: string;
  quote: string;
  name: string;
  role: string;
  avatar: string;
  linkedinHref: string;
  company: string;
  packageLabel: string;
  transitionLabel: string;
};

export type PlacementPartnerLogo = {
  id: string;
  name: string;
  src: string;
};

export type PlacementsListingData = {
  why: {
    eyebrow: string;
    heading: string;
    subtext: string;
    items: PlacementWhyItem[];
  };
  stories: {
    eyebrow: string;
    heading: string;
    description: string;
    items: PlacementStory[];
  };
  partners: {
    eyebrow: string;
    heading: string;
    logos: PlacementPartnerLogo[];
  };
  webinarsHeading: string;
  webinarsSubtext: string;
  cta: ResourceListingCta & { image?: string; imageAlt?: string };
  seo?: PublicSeoMeta | null;
  comingSoon: ResourceComingSoon;
};

export type PlacementCourseOption = {
  id: string;
  title: string;
  category: string;
};
