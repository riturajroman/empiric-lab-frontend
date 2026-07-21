export type ConsultingHeroData = {
  eyebrow: string;
  heading: string;
  subtext: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  image: string;
  imagePlaceholder?: boolean;
  stat: { label: string; value: string; icon: string };
};

export type ConsultingValuePropositionData = {
  heading: string;
  description: string;
};

export type ConsultingServiceTile = {
  id: string;
  title: string;
  icon: string;
  items: string[];
};

export type ConsultingServicesTilesData = {
  heading: string;
  tiles: ConsultingServiceTile[];
};

export type ConsultingDiagramSectionData = {
  image: string;
  imageAlt: string;
  /** When true, show a labeled placeholder if image is missing later */
  isPlaceholder?: boolean;
};

export type ConsultingOutcomeCard = {
  id: string;
  title: string;
  description: string;
  icon: string;
  variant: "productivity" | "modernization" | "resilience" | "predictability";
  metric?: string;
  metricLabel?: string;
  tags?: string[];
  progressLabel?: string;
  progressValue?: string;
  progressPercent?: number;
};

export type ConsultingOutcomesData = {
  eyebrow: string;
  heading: string;
  cards: ConsultingOutcomeCard[];
};

export type ConsultingServiceCard = {
  id: string;
  title: string;
  icon: string;
  items: string[];
  ctaLabel: string;
  ctaHref: string;
  /** Top border accent: blue default, orange featured */
  accent: "blue" | "orange";
};

export type ConsultingServiceCardsData = {
  heading: string;
  description: string;
  cards: ConsultingServiceCard[];
};

export type ConsultingFrameworkStage = {
  id: string;
  stage: string;
  number: string;
  title: string;
  description: string;
  icon: string;
  iconBg: string;
  progress: number;
};

export type ConsultingFrameworkData = {
  heading: string;
  description: string;
  stages: ConsultingFrameworkStage[];
};

export type ConsultingWorkshopAction = {
  id: string;
  title: string;
  description: string;
  icon: string;
  href: string;
  variant: "primary" | "secondary";
};

export type ConsultingWorkshopData = {
  heading: string;
  description: string;
  image: string;
  actions: ConsultingWorkshopAction[];
};

export type ConsultingPageData = {
  hero: ConsultingHeroData;
  valueProposition: ConsultingValuePropositionData;
  servicesTiles: ConsultingServicesTilesData;
  methodology: ConsultingDiagramSectionData;
  architecture: ConsultingDiagramSectionData;
  outcomes: ConsultingOutcomesData;
  serviceCards: ConsultingServiceCardsData;
  framework: ConsultingFrameworkData;
  workshop: ConsultingWorkshopData;
};
