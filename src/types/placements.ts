import type { ResourceListingCta, ResourceWhyItem } from "@/types/resources-shared";

/** Placement success story — extends home testimonial shape with career outcome fields. */
export type PlacementStory = {
  id: string;
  quote: string;
  name: string;
  role: string;
  avatar: string;
  linkedinHref: string;
  company: string;
  packageLabel: string;
  /** e.g. "Business Analyst → Scrum Master" */
  transitionLabel: string;
};

export type PlacementsListingData = {
  why: {
    eyebrow: string;
    heading: string;
    subtext: string;
    items: ResourceWhyItem[];
  };
  stories: {
    heading: string;
    description: string;
    items: PlacementStory[];
  };
  webinarsHeading: string;
  webinarsSubtext: string;
  cta: ResourceListingCta;
};
