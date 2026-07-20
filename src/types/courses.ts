export type CourseBreadcrumb = {
  id: string;
  label: string;
  href?: string;
  isHome?: boolean;
};

export type CourseInfoTone = "purple" | "orange" | "blue" | "teal";

export type CourseInfoIcon =
  | "clock"
  | "monitor"
  | "user"
  | "shield"
  | "book"
  | "users"
  | "star"
  | "award";

export type CourseInfoItem = {
  id: string;
  icon: CourseInfoIcon;
  tone: CourseInfoTone;
  label: string;
  value: string;
};

export type CoursePricingFeature = {
  id: string;
  icon: CourseInfoIcon;
  tone: CourseInfoTone;
  label: string;
};

export type CoursePricingCardData = {
  image: string;
  imageAlt: string;
  liveBadge: string;
  feeLabel: string;
  price: number;
  examFeeBadge: string;
  features: CoursePricingFeature[];
  ctaLabel: string;
  ctaHref: string;
  noPrereqLabel: string;
  advisorLabel: string;
};

export type CourseTrustStat = {
  id: string;
  icon: CourseInfoIcon | "live";
  tone: "purple" | "green";
  value: string;
  label: string;
  showStars?: boolean;
};

export type CourseTrustLogo = {
  id: string;
  name: string;
  src?: string;
};

export type CourseTrustBarData = {
  stats: CourseTrustStat[];
  trustedLabel: string;
  logos: CourseTrustLogo[];
};

export type CourseGuaranteeBarData = {
  guaranteeTitle: string;
  guaranteeDescription: string;
  partnerTitle: string;
  partnerDescription: string;
  partnerLogo?: string;
  partnerLogoAlt: string;
};

export type CourseHighlightIcon =
  | "headset"
  | "box"
  | "compass"
  | "headphones"
  | "guide"
  | "swap";

export type CourseHighlightItem = {
  id: string;
  icon: CourseHighlightIcon;
  text: string;
};

export type CourseGlanceRow = {
  id: string;
  label: string;
  value: string;
};

export type CourseHighlightsData = {
  badge: string;
  heading: string;
  items: CourseHighlightItem[];
  glance: {
    title: string;
    rows: CourseGlanceRow[];
    ctaLabel: string;
    ctaHref: string;
  };
};

export type CourseHeroData = {
  breadcrumbs: CourseBreadcrumb[];
  badge: string;
  titleBefore: string;
  titleHighlight: string;
  titleAfter: string;
  description: string;
  infoItems: CourseInfoItem[];
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  highlights: string[];
  pricingCard: CoursePricingCardData;
  trustBar: CourseTrustBarData;
  guaranteeBar: CourseGuaranteeBarData;
};
