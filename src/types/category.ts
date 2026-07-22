import type { BreadcrumbItem } from "@/types/breadcrumb";

export type CategoryFeature = {
  id: string;
  label: string;
};

export type CategoryCta = {
  label: string;
  href: string;
};

export type CategoryEnrolled = {
  avatars: string[];
  label: string;
};

export type CategoryStat = {
  id: string;
  value: string;
  label: string;
  icon: "user" | "users" | "building" | "globe";
  tone: "green" | "amber" | "pink" | "blue";
};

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

export type CategoryPageData = {
  category: CategoryMeta;
  breadcrumbs: BreadcrumbItem[];
  heading: string;
  subtext: string;
  enrolled: CategoryEnrolled;
  features: CategoryFeature[];
  primaryCta: CategoryCta;
  secondaryCta: CategoryCta;
  heroImage: string;
  heroImageAlt: string;
  stats: CategoryStat[];
  mentorshipCta: CategoryMentorshipCtaData;
};
