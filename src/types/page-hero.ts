import type { BreadcrumbItem } from "@/types/breadcrumb";

export type PageHeroFeature = {
  id: string;
  label: string;
};

export type PageHeroCta = {
  label: string;
  href: string;
};

export type PageHeroSocialProof = {
  avatars: string[];
  label: string;
};

export type PageHeroStat = {
  id: string;
  value: string;
  label: string;
  /** Iconify name (`lucide:users`) or legacy key (`user` / `users` / …). */
  icon: string;
  tone: "green" | "amber" | "pink" | "blue";
};

/** Shared listing/detail hero used by category, resources, etc. */
export type PageHeroData = {
  breadcrumbs: BreadcrumbItem[];
  heading: string;
  subtext: string;
  enrolled: PageHeroSocialProof;
  features: PageHeroFeature[];
  primaryCta: PageHeroCta;
  secondaryCta: PageHeroCta;
  heroImage: string;
  heroImageAlt: string;
  stats: PageHeroStat[];
};
