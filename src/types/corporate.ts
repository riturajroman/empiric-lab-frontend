export type CorporateHeroBadge = {
  id: string;
  label: string;
  icon: string;
};

export type CorporateAudienceCard = {
  id: string;
  title: string;
  description: string;
  icon: string;
  accent?: boolean;
};

export type CorporateHeroData = {
  eyebrow: string;
  headingLine1: string;
  headingLine2: string;
  subtext: string;
  badges: CorporateHeroBadge[];
  primaryCta: { label: string; href: string; icon: string };
  secondaryCta: { label: string; href: string; icon: string };
  audienceHeading: string;
  audienceHeadingIcon: string;
  audiences: CorporateAudienceCard[];
  backgroundImage: string;
};

export type CorporateStat = {
  id: string;
  value: string;
  label: string;
};

export type CorporateWhyCard = {
  id: string;
  title: string;
  description: string;
  icon: string;
  watermark: string;
};

export type CorporateWhyChooseUsData = {
  eyebrow: string;
  heading: string;
  description: string;
  cards: CorporateWhyCard[];
  promise: {
    label: string;
    quote: string;
    icon: string;
    trendIcon: string;
  };
  backgroundImage: string;
};

export type CorporateTrustItem = {
  id: string;
  label: string;
  icon: string;
};

export type CorporateAdvantageItem = {
  id: string;
  title: string;
  description: string;
};

export type CorporateHighlight = {
  id: string;
  title: string;
  description: string;
  icon: string;
  tone: "blue" | "orange";
};

export type CorporateFaqItem = {
  id: string;
  question: string;
  answer: string;
  icon: string;
};

export type CorporateBuiltAroundData = {
  heading: string;
  headingAccent: string;
  description: string;
  advantage: {
    title: string;
    titleIcon: string;
    decorImage: string;
    checkIcon: string;
    items: CorporateAdvantageItem[];
    ctaLabel: string;
    ctaHref: string;
    ctaIcon: string;
  };
  highlights: CorporateHighlight[];
  faqHeading: string;
  faqHeadingAccent: string;
  faqs: CorporateFaqItem[];
};

export type CorporatePageData = {
  hero: CorporateHeroData;
  stats: CorporateStat[];
  whyChooseUs: CorporateWhyChooseUsData;
  trustBar: CorporateTrustItem[];
  builtAround: CorporateBuiltAroundData;
  programs: CorporateProgramsData;
  process: CorporateProcessData;
};

export type CorporateProgram = {
  id: string;
  title: string;
  description: string;
  topics: string[];
};

export type CorporateProgramsData = {
  eyebrow: string;
  heading: string;
  description: string;
  programs: CorporateProgram[];
};

export type CorporateProcessStep = {
  id: string;
  number: string;
  title: string;
  description: string;
};

export type CorporateProcessData = {
  eyebrow: string;
  heading: string;
  description: string;
  steps: CorporateProcessStep[];
};
