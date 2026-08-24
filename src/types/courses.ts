import type { BreadcrumbItem } from "@/types/breadcrumb";

/** @deprecated Use BreadcrumbItem from @/types/breadcrumb */
export type CourseBreadcrumb = BreadcrumbItem;

export type CourseInfoTone = "purple" | "orange" | "blue" | "teal";

export type CourseInfoIcon =
  | "clock"
  | "monitor"
  | "user"
  | "shield"
  | "book"
  | "users"
  | "star"
  | "award"
  | (string & {});

export type CourseInfoItem = {
  id: string;
  /** Legacy key, Iconify `prefix:name`, or image URL */
  icon: string;
  tone: CourseInfoTone;
  label: string;
  value: string;
};

export type CoursePricingFeature = {
  id: string;
  icon: string;
  tone: CourseInfoTone;
  label: string;
};

export type CoursePricingCardData = {
  image: string;
  imageAlt: string;
  liveBadge: string;
  feeLabel: string;
  price?: number | null;
  /** Struck-through compare / MRP — hide when ≤ sale price */
  originalPrice?: number | null;
  examFeeBadge: string;
  features: CoursePricingFeature[];
  ctaLabel: string;
  ctaHref: string;
  noPrereqLabel: string;
  advisorLabel: string;
};

export type CourseTrustStat = {
  id: string;
  /** Legacy key, `live`, Iconify name, or image URL */
  icon: string;
  tone: "purple" | "green";
  value: string;
  label: string;
  showStars?: boolean;
};

export type CourseTrustLogo = {
  id: string;
  name: string;
  /** Optional uploaded / static image — preferred over built-in brand icons */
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
  /** Right badge text lines (defaults match the SAFe “Provided by” block) */
  badgeTitle?: string;
  badgeEyebrow?: string;
  badgeSubtitle?: string;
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
  /** Iconify name (`lucide:headset`) or legacy key (`headset`). */
  icon: string;
  text: string;
};

export type CoursePdfFile = {
  id: string;
  url: string;
  label: string;
};

export type CourseGlanceRow = {
  id: string;
  label: string;
  value: string;
};

export type CourseHighlightsData = {
  badge: string;
  heading: string;
  /** Full course title — prefilled into the curriculum download lead form. */
  courseTitle: string;
  courseId?: string;
  curriculumPdfs?: CoursePdfFile[];
  items: CourseHighlightItem[];
  glance: {
    title: string;
    rows: CourseGlanceRow[];
    ctaLabel: string;
  };
};

export type CourseBodyTab = {
  id: string;
  label: string;
  /** Section id to scroll to. Omit when `href` is a direct link (e.g. tel:). */
  targetId?: string;
  href?: string;
};

/** Admin-toggleable course body sections (Overview through FAQ). */
export type CourseSectionKey =
  | "overview"
  | "curriculum"
  | "batches"
  | "about"
  | "objectives"
  | "exam"
  | "test"
  | "faq";

export type SectionStatus = "draft" | "published";

export type CourseOverviewData = {
  badge: string;
  title: string;
  description: string;
  features: { id: string; icon: string; label: string }[];
};

export type CourseCurriculumModule = {
  id: string;
  title: string;
  content: string;
};

export type CourseCurriculumData = {
  badge: string;
  title: string;
  downloadLabel: string;
  /** Full course title — prefilled into the curriculum download lead form. */
  courseTitle: string;
  courseId?: string;
  curriculumPdfs?: CoursePdfFile[];
  modules: CourseCurriculumModule[];
};

export type CourseAboutCertificationItem = {
  id: string;
  title: string;
  content: string;
};

export type CourseAboutCertificationData = {
  badge: string;
  title: string;
  items: CourseAboutCertificationItem[];
};

export type CourseObjectiveItem = {
  id: string;
  number: string;
  icon: string;
  title: string;
  description: string;
};

export type CourseObjectivesData = {
  badge: string;
  title: string;
  items: CourseObjectiveItem[];
};

export type CourseBatch = {
  id: string;
  timingBadge: string;
  /** Empty string when early bird is not active or when batchGuaranteed is true. */
  discountBadge: string;
  dateRange: string;
  timeRange: string;
  modeLabel: string;
  batchTypeLabel: string;
  trainerName: string;
  startDate?: string;
  endDate?: string;
  price: number;
  originalPrice: number;
  /** True when the early bird offer is currently active. */
  earlyBirdActive?: boolean;
  /** Remaining early bird seats (when active). */
  earlyBirdMaxUsers?: number | null;
  /** When true, shows ✓ Batch Guaranteed badge and hides discount badge. */
  batchGuaranteed?: boolean;
  emiLabel: string;
  downloadLabel: string;
  downloadHref: string;
  enrollLabel: string;
  enrollHref: string;
};

export type CourseBatchesData = {
  badge: string;
  title: string;
  batches: CourseBatch[];
  /** Id of batch shown in the sticky sidebar (excluded from left list). */
  sidebarBatchId?: string;
};

export type CourseExamStat = {
  id: string;
  label: string;
  value: string;
  hint: string;
};

export type CourseExamGuideData = {
  badge: string;
  title: string;
  description: string;
  stats: CourseExamStat[];
};

export type CourseTestDomain = {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
};

export type CourseTestData = {
  title: string;
  enrolledLabel: string;
  enrolledExtra: string;
  avatars: string[];
  domains: CourseTestDomain[];
  mockTestsLabel: string;
  durationLabel: string;
  marksLabel: string;
  ctaLabel: string;
  ctaHref: string;
  decorationImage: string;
};

export type CourseFaqItem = {
  id: string;
  question: string;
  answer: string;
};

export type CourseFaqData = {
  badge: string;
  title: string;
  items: CourseFaqItem[];
};

export type CourseCertificateSidebarData = {
  image: string;
  imageAlt: string;
  ctaLabel: string;
  linkedinUrl?: string;
  shareTitle?: string;
  shareMessage?: string;
};

export type CourseInquiryFormData = {
  title: string;
  subtitle: string;
  firstNameLabel: string;
  firstNamePlaceholder: string;
  lastNameLabel: string;
  lastNamePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  countryCode: string;
  messageLabel: string;
  messagePlaceholder: string;
  termsPrefix: string;
  termsLabel: string;
  termsHref: string;
  privacyConnector: string;
  privacyLabel: string;
  privacyHref: string;
  submitLabel: string;
};

export type CourseNextStepCtaData = {
  eyebrow: string;
  titleBefore: string;
  titleHighlight: string;
  titleAfter: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  image: string;
  imageAlt: string;
};

export type CourseBatchSummaryData = {
  id?: string;
  /** Sidebar card heading, e.g. “Upcoming batch”. */
  title: string;
  timingBadge: string;
  /** Empty string when early bird is not active or batchGuaranteed is true. */
  discountBadge: string;
  dateRange: string;
  timeRange: string;
  modeLabel: string;
  batchTypeLabel: string;
  instructorName: string;
  startDate?: string;
  endDate?: string;
  price: number;
  originalPrice: number;
  /** True when the early bird offer is currently active. */
  earlyBirdActive?: boolean;
  /** Remaining early bird seats. */
  earlyBirdMaxUsers?: number | null;
  /** When true, displays ✓ Batch Guaranteed badge. */
  batchGuaranteed?: boolean;
  emiLabel: string;
  enrollLabel: string;
  enrollHref: string;
  viewDatesLabel: string;
  viewDatesHref: string;
};

export type CourseBodyData = {
  tabs: CourseBodyTab[];
  overview: CourseOverviewData;
  curriculum: CourseCurriculumData;
  aboutCertification: CourseAboutCertificationData;
  objectives: CourseObjectivesData;
  batches: CourseBatchesData;
  examGuide: CourseExamGuideData;
  test: CourseTestData;
  faq: CourseFaqData;
  certificate: CourseCertificateSidebarData;
  inquiryForm: CourseInquiryFormData;
  batchSummary: CourseBatchSummaryData;
  courseId?: string;
  courseSlug?: string;
  courseTitle?: string;
  categorySlug?: string;
  curriculumPdfs?: CoursePdfFile[];
  /** Sections currently in draft — hidden from the body and their sticky tab. */
  hiddenSections: CourseSectionKey[];
};

export type CoursePartnerLogo = {
  id: string;
  src: string;
  alt: string;
};

/** Partner logos (max 2) + accent/title copy under breadcrumbs. */
export type CoursePartnerStrip = {
  logos: CoursePartnerLogo[];
  /** Orange line, e.g. “Official SAFe® certification course”. */
  accentText: string;
  /** Bold line, e.g. “Official Bronze Partner”. */
  title: string;
};

export type CourseHeroMetric = {
  id: string;
  value: string;
  label: string;
};

export type CourseHeroData = {
  breadcrumbs: CourseBreadcrumb[];
  partnerStrip: CoursePartnerStrip;
  titleBefore: string;
  titleHighlight: string;
  titleAfter: string;
  description: string;
  infoItems: CourseInfoItem[];
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  highlights: string[];
  pricingCard: CoursePricingCardData;
  /** Simple text metrics at the bottom of the left column (rating, learners, …). */
  metrics: CourseHeroMetric[];
  courseId?: string;
  brochurePdfs?: CoursePdfFile[];
};
