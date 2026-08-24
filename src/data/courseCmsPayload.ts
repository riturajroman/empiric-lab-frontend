/**
 * Course CMS payload helpers — safe for client (admin) and server.
 * Server fetch lives in `courseCms.ts`.
 */
import {
  COURSE_CONTENT_BY_SLUG,
  type CoursePageContent,
} from "@/data/courseContentBySlug";
import {
  getCourseIdentity,
  resolveCourseSlug,
} from "@/data/courseIdentity";
import {
  COURSE_OFFERS_BY_SLUG,
  FALLBACK_OFFER,
  type CourseOffer,
} from "@/data/courseOffers";
import {
  DEFAULT_COURSE_LISTING_CARD,
  parseCourseListingCard,
  type CourseListingCard,
} from "@/data/courseListingCard";
import {
  defaultCourseHeroCms,
  type CourseHeroCms,
} from "@/data/courseHeroCms";
import type {
  CourseExamGuideData,
  CourseExamStat,
  CourseInfoItem,
  CourseInfoTone,
  CoursePartnerLogo,
  CoursePartnerStrip,
  CourseSectionKey,
  CourseTrustLogo,
  CourseTrustStat,
  SectionStatus,
} from "@/types/courses";

const COURSE_SECTION_KEYS: CourseSectionKey[] = [
  "overview",
  "curriculum",
  "batches",
  "about",
  "objectives",
  "exam",
  "test",
  "faq",
];

export type CourseCmsPayload = {
  page: CoursePageContent;
  offer: CourseOffer;
  /** Full CourseHeroSection chrome (pricing image, trust, guarantee, CTAs, info grid). */
  hero: CourseHeroCms;
  /** Home / category / explore listing card icons + labels. */
  listingCard: CourseListingCard;
  certificateImage: string;
  certificateImageAlt: string;
  /** CourseCertificateCard CTA label (default: Connect With Us on LinkedIn). */
  certificateCtaLabel: string;
  /** LinkedIn profile / company URL. */
  certificateLinkedinUrl: string;
  /** Native share sheet / LinkedIn title. */
  certificateShareTitle: string;
  /** Prefill message for LinkedIn / native share. */
  certificateShareMessage: string;
  seoDescription: string;
};

/** Shared SAFe / fallback exam guide when a course has no CMS override. */
export const DEFAULT_EXAM_GUIDE: CourseExamGuideData = {
  badge: "Exam Guide",
  title: "Prepare for the SAFe Certification Exam with Confidence",
  description:
    "Use this summary to plan your preparation, understand the exam structure, and avoid surprises after completing the course.",
  stats: [
    { id: "format", label: "FORMAT", value: "45 questions", hint: "90 minutes, closed book" },
    { id: "delivery", label: "DELIVERY", value: "Web-based", hint: "Closed book, no outside assistance" },
    { id: "attempts", label: "ATTEMPTS", value: "First two included", hint: "Use within the access window" },
    { id: "renewal", label: "RENEWAL", value: "Yearly", hint: "Membership + continuing education" },
  ],
};

type CourseTestCms = NonNullable<CoursePageContent["test"]>;

const DEFAULT_TEST: Required<
  Pick<
    CourseTestCms,
    | "title"
    | "enrolledLabel"
    | "enrolledExtra"
    | "avatars"
    | "domains"
    | "mockTestsLabel"
    | "durationLabel"
    | "marksLabel"
    | "ctaLabel"
    | "ctaHref"
  >
> = {
  title: "AI-Empowered SAFe Practice Test",
  enrolledLabel: "Enrolled students this week",
  enrolledExtra: "+42",
  avatars: [
    "https://d8woh22woc6bf.cloudfront.net/courses/192308a8-2291-4b35-a459-529f858d745f-original.webp",
    "https://d8woh22woc6bf.cloudfront.net/courses/25b5c962-67f1-4287-8d1a-fd8437529fe5-original.webp",
  ],
  domains: [
    {
      id: "d1",
      icon: "shield",
      title: "SAFe Principles Application",
      subtitle: "Master the core agile values at scale.",
    },
    {
      id: "d2",
      icon: "train",
      title: "Agile Release Train (ART) Coordination",
      subtitle: "Syncing multi-team delivery cycles.",
    },
    {
      id: "d3",
      icon: "calendar",
      title: "Program Increment (PI) Planning",
      subtitle: "Strategic alignment and execution.",
    },
  ],
  mockTestsLabel: "4 Mock Tests",
  durationLabel: "15 Mins",
  marksLabel: "80 Marks",
  ctaLabel: "Start Test Now",
  ctaHref: "#start-quiz",
};

function str(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim().length > 0 ? value : fallback;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function asNumber(value: unknown, fallback: number): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value);
    if (Number.isFinite(n)) return n;
  }
  return fallback;
}

function asOptionalNumber(value: unknown, fallback: number | null = null): number | null {
  if (value === null || value === "") return null;
  if (typeof value === "number") {
    return Number.isFinite(value) && value > 0 ? value : null;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed === "" || trimmed === "null") return null;
    const n = Number(trimmed);
    return Number.isFinite(n) && n > 0 ? n : null;
  }
  return fallback;
}

function asOffer(value: unknown, fallback: CourseOffer): CourseOffer {
  if (!isRecord(value)) return fallback;
  const price = "price" in value ? asOptionalNumber(value.price, null) : fallback.price;
  const originalPrice = "originalPrice" in value ? asOptionalNumber(value.originalPrice, null) : fallback.originalPrice;
  const batchDefaultPrice = typeof price === "number" && price > 0 ? price : (fallback.price ?? 0);
  const batchDefaultOrig = typeof originalPrice === "number" && originalPrice > 0 ? originalPrice : (fallback.originalPrice ?? 0);

  const rawBatches = Array.isArray(value.batches) && value.batches.length > 0 ? value.batches : fallback.batches;
  const batches: CourseOffer["batches"] = rawBatches.map((raw, i) => {
    const v = isRecord(raw) ? raw : {};
    const fb = fallback.batches[i] ?? fallback.batches[0];
    const startDateRaw = typeof v.startDate === "string" ? v.startDate.trim() : "";
    const startDateFb = typeof fb?.startDate === "string" ? fb.startDate : "";
    const endDateRaw = typeof v.endDate === "string" ? v.endDate.trim() : "";
    const endDateFb = typeof fb?.endDate === "string" ? fb.endDate : "";
    return {
      id: str(v.id, fb?.id ?? `batch-${i}`),
      timingBadge: v.timingBadge === "Weekend" ? "Weekend" : "Weekday",
      dateRange: str(v.dateRange, fb?.dateRange ?? ""),
      timeRange: str(v.timeRange, fb?.timeRange ?? ""),
      modeLabel: str(v.modeLabel, fb?.modeLabel ?? "Online Classroom"),
      batchTypeLabel: str(v.batchTypeLabel, fb?.batchTypeLabel ?? "Weekday Batch"),
      trainerName: str(v.trainerName, fb?.trainerName ?? ""),
      ...(startDateRaw || startDateFb ? { startDate: startDateRaw || startDateFb } : {}),
      ...(endDateRaw || endDateFb ? { endDate: endDateRaw || endDateFb } : {}),
      batchGuaranteed: typeof v.batchGuaranteed === "boolean" ? v.batchGuaranteed : Boolean(fb?.batchGuaranteed),
      price: asNumber(v.price, fb?.price ?? batchDefaultPrice),
      originalPrice: asNumber(v.originalPrice, fb?.originalPrice ?? batchDefaultOrig),
      earlyBirdEndDate:
        "earlyBirdEndDate" in v
          ? (typeof v.earlyBirdEndDate === "string" && v.earlyBirdEndDate.trim() ? v.earlyBirdEndDate.trim() : null)
          : (typeof fb?.earlyBirdEndDate === "string" && fb.earlyBirdEndDate ? fb.earlyBirdEndDate : null),
      earlyBirdMaxUsers:
        "earlyBirdMaxUsers" in v
          ? (typeof v.earlyBirdMaxUsers === "number" && Number.isFinite(v.earlyBirdMaxUsers)
              ? v.earlyBirdMaxUsers
              : typeof v.earlyBirdMaxUsers === "string" && v.earlyBirdMaxUsers.trim() !== ""
                ? Number(v.earlyBirdMaxUsers) || null
                : null)
          : (typeof fb?.earlyBirdMaxUsers === "number" ? fb.earlyBirdMaxUsers : null),
      ...(typeof v.emiLabel === "string" && v.emiLabel.trim()
        ? { emiLabel: v.emiLabel.trim() }
        : fb?.emiLabel
          ? { emiLabel: fb.emiLabel }
          : {}),
      ...(typeof v.downloadLabel === "string" && v.downloadLabel.trim()
        ? { downloadLabel: v.downloadLabel.trim() }
        : fb?.downloadLabel
          ? { downloadLabel: fb.downloadLabel }
          : {}),
      ...(typeof v.enrollLabel === "string" && v.enrollLabel.trim()
        ? { enrollLabel: v.enrollLabel.trim() }
        : fb?.enrollLabel
          ? { enrollLabel: fb.enrollLabel }
          : {}),
    };
  });

  const upcomingRaw = isRecord(value.upcomingBatch) ? value.upcomingBatch : null;
  const upcomingFallback = fallback.upcomingBatch;
  const first = batches[0];
  const upcomingBatch = upcomingRaw
    ? {
        title: str(upcomingRaw.title, upcomingFallback?.title || "Upcoming batch"),
        timingBadge: str(upcomingRaw.timingBadge, upcomingFallback?.timingBadge || first?.timingBadge || "Weekday"),
        dateRange: str(upcomingRaw.dateRange, upcomingFallback?.dateRange || first?.dateRange || ""),
        timeRange: str(upcomingRaw.timeRange, upcomingFallback?.timeRange || first?.timeRange || ""),
        modeLabel: str(upcomingRaw.modeLabel, upcomingFallback?.modeLabel || first?.modeLabel || "Online Classroom"),
        batchTypeLabel: str(
          upcomingRaw.batchTypeLabel,
          upcomingFallback?.batchTypeLabel || first?.batchTypeLabel || "Weekday Batch",
        ),
        instructorName: str(
          upcomingRaw.instructorName,
          upcomingFallback?.instructorName || first?.trainerName || "",
        ),
        price: asNumber(upcomingRaw.price, upcomingFallback?.price ?? first?.price ?? price),
        originalPrice: asNumber(
          upcomingRaw.originalPrice,
          upcomingFallback?.originalPrice ?? first?.originalPrice ?? originalPrice,
        ),
        emiLabel: str(
          upcomingRaw.emiLabel,
          upcomingFallback?.emiLabel || first?.emiLabel || "",
        ),
        enrollLabel: str(upcomingRaw.enrollLabel, upcomingFallback?.enrollLabel || "Enroll Now"),
        viewDatesLabel: str(
          upcomingRaw.viewDatesLabel,
          upcomingFallback?.viewDatesLabel || "View all Schedules",
        ),
      }
    : upcomingFallback;

  return {
    price,
    originalPrice,
    examFeeBadge: str(value.examFeeBadge, fallback.examFeeBadge),
    bonusLabel: str(value.bonusLabel, fallback.bonusLabel),
    weekdayTrainer: str(value.weekdayTrainer, fallback.weekdayTrainer),
    weekendTrainer: str(value.weekendTrainer, fallback.weekendTrainer),
    shareHashtags: str(value.shareHashtags, fallback.shareHashtags),
    nextStepDescription: str(value.nextStepDescription, fallback.nextStepDescription),
    batches,
    ...(upcomingBatch ? { upcomingBatch } : {}),
  };
}

function pickArray<T>(value: unknown, fallback: T[]): T[] {
  return Array.isArray(value) && value.length > 0 ? (value as T[]) : fallback;
}

function asExamGuide(value: unknown, fallback?: CourseExamGuideData): CourseExamGuideData | undefined {
  const base = fallback ?? DEFAULT_EXAM_GUIDE;
  if (!isRecord(value)) return fallback ?? DEFAULT_EXAM_GUIDE;
  // Distinguish "field never set" (legacy course -> fall back to defaults) from
  // "admin explicitly cleared every stat" (an intentional array, possibly empty,
  // that must be respected as-is so heading/description-only exam guides work).
  const hasStatsField = Array.isArray(value.stats);
  const statsRaw = hasStatsField ? value.stats : base.stats;
  const stats: CourseExamStat[] = asRecordArray(statsRaw).map((v, i) => ({
    id: typeof v.id === "string" && v.id ? v.id : `stat-${i}`,
    label: typeof v.label === "string" ? v.label : "",
    value: typeof v.value === "string" ? v.value : "",
    hint: typeof v.hint === "string" ? v.hint : "",
  }));
  return {
    badge: str(value.badge, base.badge),
    title: str(value.title, base.title),
    description: typeof value.description === "string" ? value.description : base.description,
    stats: hasStatsField ? stats : base.stats,
  };
}

function asTest(value: unknown, fallback?: CoursePageContent["test"]): typeof DEFAULT_TEST {
  const base = {
    ...DEFAULT_TEST,
    ...(fallback ?? {}),
    avatars:
      fallback?.avatars && fallback.avatars.length > 0 ? fallback.avatars : DEFAULT_TEST.avatars,
    domains:
      fallback?.domains && fallback.domains.length > 0 ? fallback.domains : DEFAULT_TEST.domains,
    ctaHref: fallback?.ctaHref?.trim() || DEFAULT_TEST.ctaHref,
  };
  if (!isRecord(value)) return base;
  const domains = Array.isArray(value.domains)
    ? asRecordArray(value.domains).map((v, i) => ({
        id: typeof v.id === "string" && v.id ? v.id : `d-${i}`,
        icon: typeof v.icon === "string" && v.icon ? v.icon : "shield",
        title: typeof v.title === "string" ? v.title : "",
        subtitle: typeof v.subtitle === "string" ? v.subtitle : "",
      }))
    : base.domains;
  const avatars = Array.isArray(value.avatars)
    ? value.avatars.filter((v): v is string => typeof v === "string" && v.trim() !== "")
    : base.avatars;
  return {
    title: str(value.title, base.title),
    enrolledLabel: str(value.enrolledLabel, base.enrolledLabel),
    enrolledExtra: str(value.enrolledExtra, base.enrolledExtra),
    avatars: avatars.length > 0 ? avatars : base.avatars,
    domains: domains.length > 0 ? domains : base.domains,
    mockTestsLabel: str(value.mockTestsLabel, base.mockTestsLabel),
    durationLabel: str(value.durationLabel, base.durationLabel),
    marksLabel: str(value.marksLabel, base.marksLabel),
    ctaLabel: str(value.ctaLabel, base.ctaLabel),
    ctaHref: str(value.ctaHref, base.ctaHref || "#start-quiz"),
  };
}

/** Keeps only known section keys with a valid status; missing key = "published" everywhere it's read. */
function asSectionStatus(
  value: unknown,
  fallback?: Partial<Record<CourseSectionKey, SectionStatus>>,
): Partial<Record<CourseSectionKey, SectionStatus>> {
  const base = fallback ?? {};
  if (!isRecord(value)) return base;
  const result: Partial<Record<CourseSectionKey, SectionStatus>> = { ...base };
  for (const key of COURSE_SECTION_KEYS) {
    const raw = value[key];
    if (raw === "draft" || raw === "published") {
      result[key] = raw;
    }
  }
  return result;
}

function asRecordArray(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) return [];
  return value.filter((v): v is Record<string, unknown> => Boolean(v) && typeof v === "object");
}

const INFO_TONES: CourseInfoTone[] = ["purple", "orange", "blue", "teal"];

function asInfoItems(value: unknown, fallback: CourseInfoItem[]): CourseInfoItem[] {
  if (!Array.isArray(value) || value.length === 0) return fallback;
  return value.map((raw, i) => {
    const v = isRecord(raw) ? raw : {};
    const tone = INFO_TONES.includes(v.tone as CourseInfoTone) ? (v.tone as CourseInfoTone) : fallback[i]?.tone ?? "purple";
    return {
      id: str(v.id, fallback[i]?.id ?? `info-${i}`),
      icon: str(v.icon, fallback[i]?.icon ?? "lucide:clock"),
      tone,
      label: str(v.label, fallback[i]?.label ?? ""),
      value: str(v.value, fallback[i]?.value ?? ""),
    };
  });
}

function asTrustStats(value: unknown, fallback: CourseTrustStat[]): CourseTrustStat[] {
  if (!Array.isArray(value) || value.length === 0) return fallback;
  return value.map((raw, i) => {
    const v = isRecord(raw) ? raw : {};
    const tone = v.tone === "green" || v.tone === "purple" ? v.tone : fallback[i]?.tone ?? "purple";
    return {
      id: str(v.id, fallback[i]?.id ?? `stat-${i}`),
      icon: str(v.icon, fallback[i]?.icon ?? "lucide:star"),
      tone,
      value: str(v.value, fallback[i]?.value ?? ""),
      label: str(v.label, fallback[i]?.label ?? ""),
      showStars: typeof v.showStars === "boolean" ? v.showStars : fallback[i]?.showStars,
    };
  });
}

function asTrustLogos(value: unknown, fallback: CourseTrustLogo[]): CourseTrustLogo[] {
  if (!Array.isArray(value) || value.length === 0) return fallback;
  return value.map((raw, i) => {
    const v = isRecord(raw) ? raw : {};
    return {
      id: str(v.id, fallback[i]?.id ?? `logo-${i}`),
      name: str(v.name, fallback[i]?.name ?? ""),
      ...(typeof v.src === "string" && v.src.trim() ? { src: v.src.trim() } : {}),
    };
  });
}

function asPartnerStrip(
  value: unknown,
  fallback: CoursePartnerStrip,
  legacy?: { logoImage?: string; logoAlt?: string; accentText?: string; title?: string },
): CoursePartnerStrip {
  const raw = isRecord(value) ? value : {};
  const logosRaw = Array.isArray(raw.logos) ? raw.logos : null;
  let logos: CoursePartnerLogo[] = [];

  if (logosRaw && logosRaw.length > 0) {
    // Keep empty `src` slots so admin "Logo 1 / Logo 2" pickers survive `readCms` re-parse.
    // Public hero still filters to logos with a real src.
    logos = logosRaw.slice(0, 2).map((item, i) => {
      const v = isRecord(item) ? item : {};
      const src = typeof v.src === "string" ? v.src.trim() : "";
      return {
        id: str(v.id, `partner-logo-${i + 1}`),
        src,
        alt: str(v.alt, fallback.logos[i]?.alt || `Partner logo ${i + 1}`),
      };
    });
  } else if (legacy?.logoImage?.trim()) {
    logos = [
      {
        id: "partner-logo-1",
        src: legacy.logoImage.trim(),
        alt: legacy.logoAlt?.trim() || "Partner logo",
      },
    ];
  } else {
    logos = fallback.logos.slice(0, 2);
  }

  return {
    logos,
    accentText: str(raw.accentText, legacy?.accentText || fallback.accentText),
    title: str(raw.title, legacy?.title || fallback.title),
  };
}

function asHero(value: unknown, fallback: CourseHeroCms): CourseHeroCms {
  if (!isRecord(value)) return fallback;
  const pricing = isRecord(value.pricingCard) ? value.pricingCard : {};
  const primary = isRecord(value.primaryCta) ? value.primaryCta : {};
  const secondary = isRecord(value.secondaryCta) ? value.secondaryCta : {};
  const trust = isRecord(value.trustBar) ? value.trustBar : {};
  const guarantee = isRecord(value.guaranteeBar) ? value.guaranteeBar : {};

  const guaranteeBar = {
    guaranteeTitle: str(guarantee.guaranteeTitle, fallback.guaranteeBar.guaranteeTitle),
    guaranteeDescription: str(
      guarantee.guaranteeDescription,
      fallback.guaranteeBar.guaranteeDescription,
    ),
    partnerTitle: str(guarantee.partnerTitle, fallback.guaranteeBar.partnerTitle),
    partnerDescription: str(guarantee.partnerDescription, fallback.guaranteeBar.partnerDescription),
    badgeTitle: str(guarantee.badgeTitle, fallback.guaranteeBar.badgeTitle),
    badgeEyebrow: str(guarantee.badgeEyebrow, fallback.guaranteeBar.badgeEyebrow),
    badgeSubtitle: str(guarantee.badgeSubtitle, fallback.guaranteeBar.badgeSubtitle),
    partnerLogoAlt: str(guarantee.partnerLogoAlt, fallback.guaranteeBar.partnerLogoAlt),
    ...(typeof guarantee.partnerLogoImage === "string" && guarantee.partnerLogoImage
      ? { partnerLogoImage: guarantee.partnerLogoImage }
      : fallback.guaranteeBar.partnerLogoImage
        ? { partnerLogoImage: fallback.guaranteeBar.partnerLogoImage }
        : {}),
  };

  return {
    infoItems: asInfoItems(value.infoItems, fallback.infoItems),
    primaryCta: {
      label: str(primary.label, fallback.primaryCta.label),
      href: str(primary.href, fallback.primaryCta.href),
    },
    secondaryCta: {
      label: str(secondary.label, fallback.secondaryCta.label),
      href: str(secondary.href, fallback.secondaryCta.href),
    },
    pricingCard: {
      image: str(pricing.image, fallback.pricingCard.image),
      imageAlt: str(pricing.imageAlt, fallback.pricingCard.imageAlt),
      liveBadge: str(pricing.liveBadge, fallback.pricingCard.liveBadge),
      feeLabel: str(pricing.feeLabel, fallback.pricingCard.feeLabel),
      ctaLabel: str(pricing.ctaLabel, fallback.pricingCard.ctaLabel),
      ctaHref: str(pricing.ctaHref, fallback.pricingCard.ctaHref),
      noPrereqLabel: str(pricing.noPrereqLabel, fallback.pricingCard.noPrereqLabel),
      advisorLabel: str(pricing.advisorLabel, fallback.pricingCard.advisorLabel),
    },
    partnerStrip: asPartnerStrip(value.partnerStrip, fallback.partnerStrip, {
      logoImage: guaranteeBar.partnerLogoImage,
      logoAlt: guaranteeBar.partnerLogoAlt,
      accentText: fallback.partnerStrip.accentText,
      title: guaranteeBar.partnerTitle || fallback.partnerStrip.title,
    }),
    trustBar: {
      stats: asTrustStats(trust.stats, fallback.trustBar.stats),
      trustedLabel: str(trust.trustedLabel, fallback.trustBar.trustedLabel),
      logos: asTrustLogos(trust.logos, fallback.trustBar.logos),
    },
    guaranteeBar,
  };
}

function asPage(value: unknown, fallback: CoursePageContent): CoursePageContent {
  if (!isRecord(value)) return fallback;
  return {
    ...fallback,
    slug: str(value.slug, fallback.slug),
    title: str(value.title, fallback.title),
    shortTitle: str(value.shortTitle, fallback.shortTitle),
    badge: str(value.badge, fallback.badge),
    titleBefore: str(value.titleBefore, fallback.titleBefore),
    titleHighlight: str(value.titleHighlight, fallback.titleHighlight),
    titleAfter: typeof value.titleAfter === "string" ? value.titleAfter : fallback.titleAfter,
    description: str(value.description, fallback.description),
    duration: str(value.duration, fallback.duration),
    credential: str(value.credential, fallback.credential),
    heroBullets: pickArray(value.heroBullets, fallback.heroBullets),
    pricingFeatures: pickArray(value.pricingFeatures, fallback.pricingFeatures),
    partnerTitle: str(value.partnerTitle, fallback.partnerTitle),
    partnerDescription: str(value.partnerDescription, fallback.partnerDescription),
    highlightBadge: str(value.highlightBadge, fallback.highlightBadge),
    highlightHeading: str(value.highlightHeading, fallback.highlightHeading),
    highlightItems: pickArray(value.highlightItems, fallback.highlightItems),
    glanceTitle: str(value.glanceTitle, fallback.glanceTitle),
    glanceRows: pickArray(value.glanceRows, fallback.glanceRows),
    glanceCtaLabel: str(value.glanceCtaLabel, fallback.glanceCtaLabel),
    overviewTitle: str(value.overviewTitle, fallback.overviewTitle),
    overviewDescription: str(value.overviewDescription, fallback.overviewDescription),
    overviewFeatures: pickArray(value.overviewFeatures, fallback.overviewFeatures),
    overviewBadge: str(value.overviewBadge, fallback.overviewBadge),
    curriculumTitle: str(value.curriculumTitle, fallback.curriculumTitle),
    curriculumDownloadLabel: str(value.curriculumDownloadLabel, fallback.curriculumDownloadLabel),
    modules: pickArray(value.modules, fallback.modules),
    batchesBadge: str(value.batchesBadge, fallback.batchesBadge),
    batchesTitle: str(value.batchesTitle, fallback.batchesTitle),
    aboutBadge: str(value.aboutBadge, fallback.aboutBadge || "About Certification"),
    aboutTitle: str(value.aboutTitle, fallback.aboutTitle),
    aboutItems: pickArray(value.aboutItems, fallback.aboutItems),
    objectivesBadge: str(value.objectivesBadge, fallback.objectivesBadge || "Learning Objectives"),
    objectivesTitle: str(value.objectivesTitle, fallback.objectivesTitle),
    objectives: pickArray(value.objectives, fallback.objectives),
    examGuide: asExamGuide(value.examGuide, fallback.examGuide ?? DEFAULT_EXAM_GUIDE),
    test: asTest(value.test, fallback.test ?? DEFAULT_TEST),
    faqBadge: str(value.faqBadge, fallback.faqBadge || "Frequently Asked Questions"),
    faqTitle: str(value.faqTitle, fallback.faqTitle),
    faqs: pickArray(value.faqs, fallback.faqs),
    nextStepEyebrow: str(value.nextStepEyebrow, fallback.nextStepEyebrow || "TAKE THE NEXT STEP"),
    nextStepTitleBefore: str(
      value.nextStepTitleBefore,
      fallback.nextStepTitleBefore || "Ready to Prepare for Your ",
    ),
    nextStepHighlight: str(value.nextStepHighlight, fallback.nextStepHighlight),
    nextStepTitleAfter: typeof value.nextStepTitleAfter === "string"
      ? value.nextStepTitleAfter
      : fallback.nextStepTitleAfter || " Certification?",
    nextStepDescription: str(value.nextStepDescription, fallback.nextStepDescription),
    nextStepPrimaryLabel: str(
      value.nextStepPrimaryLabel,
      fallback.nextStepPrimaryLabel || "View Upcoming Batch",
    ),
    nextStepPrimaryHref: str(value.nextStepPrimaryHref, fallback.nextStepPrimaryHref || "#batches"),
    nextStepSecondaryLabel: str(
      value.nextStepSecondaryLabel,
      fallback.nextStepSecondaryLabel || "Talk to Advisor",
    ),
    nextStepSecondaryHref: str(
      value.nextStepSecondaryHref,
      fallback.nextStepSecondaryHref || "/contact-us#enquiry",
    ),
    nextStepImage: str(
      value.nextStepImage,
      fallback.nextStepImage ||
        "https://d8woh22woc6bf.cloudfront.net/courses/9a0c964c-2369-4fe2-8cf5-e776d3f4de41-original.webp",
    ),
    nextStepImageAlt: str(
      value.nextStepImageAlt,
      fallback.nextStepImageAlt || "Course advisor ready to help you enroll",
    ),
    isSafe: typeof value.isSafe === "boolean" ? value.isSafe : fallback.isSafe,
    category: typeof value.category === "string" && value.category.trim()
      ? value.category.trim()
      : fallback.category,
    sectionStatus: asSectionStatus(value.sectionStatus, fallback.sectionStatus),
  };
}

function heroForPage(page: CoursePageContent): CourseHeroCms {
  return defaultCourseHeroCms(
    page.duration,
    page.credential,
    page.partnerTitle,
    page.partnerDescription,
    page.badge || "Official certification course",
  );
}

/** Static fallback bundle (used when API is down or contentJson missing). */
export function getStaticCourseCmsBundle(slug: string): CourseCmsPayload | null {
  const canonical = resolveCourseSlug(slug);
  const identity = getCourseIdentity(canonical);
  const pageRaw = COURSE_CONTENT_BY_SLUG[canonical];
  if (!pageRaw || !identity) return null;
  const offer = COURSE_OFFERS_BY_SLUG[canonical] ?? FALLBACK_OFFER;
  const page = {
    ...pageRaw,
    slug: identity.slug,
    title: identity.title,
    shortTitle: identity.title,
    examGuide: pageRaw.examGuide ?? DEFAULT_EXAM_GUIDE,
    test: pageRaw.test ?? DEFAULT_TEST,
    aboutBadge: pageRaw.aboutBadge || "About Certification",
    objectivesBadge: pageRaw.objectivesBadge || "Learning Objectives",
    faqBadge: pageRaw.faqBadge || "Frequently Asked Questions",
    nextStepEyebrow: pageRaw.nextStepEyebrow || "TAKE THE NEXT STEP",
    nextStepTitleBefore: pageRaw.nextStepTitleBefore || "Ready to Prepare for Your ",
    nextStepTitleAfter: pageRaw.nextStepTitleAfter ?? " Certification?",
    nextStepDescription: pageRaw.nextStepDescription || offer.nextStepDescription,
    nextStepPrimaryLabel: pageRaw.nextStepPrimaryLabel || "View Upcoming Batch",
    nextStepPrimaryHref: pageRaw.nextStepPrimaryHref || "#batches",
    nextStepSecondaryLabel: pageRaw.nextStepSecondaryLabel || "Talk to Advisor",
    nextStepSecondaryHref: pageRaw.nextStepSecondaryHref || "/contact-us#enquiry",
    nextStepImage:
      pageRaw.nextStepImage ||
      "https://d8woh22woc6bf.cloudfront.net/courses/9a0c964c-2369-4fe2-8cf5-e776d3f4de41-original.webp",
    nextStepImageAlt: pageRaw.nextStepImageAlt || "Course advisor ready to help you enroll",
    sectionStatus: pageRaw.sectionStatus ?? {},
  };
  return {
    page,
    offer,
    hero: heroForPage(page),
    listingCard: parseCourseListingCard(undefined),
    certificateImage: identity.certificateImage,
    certificateImageAlt: identity.certificateImageAlt,
    certificateCtaLabel: "Connect With Us on LinkedIn",
    certificateLinkedinUrl: "https://www.linkedin.com/company/empiric-management-solutions/",
    certificateShareTitle: identity.title,
    certificateShareMessage: `Proud to share my ${identity.title} credential from Empiric Management Solutions! ${offer.shareHashtags}`,
    seoDescription: identity.seoDescription,
  };
}

export function emptyCourseCmsPayload(slug = "", category: CoursePageContent["category"] = "safe"): CourseCmsPayload {
  const page: CoursePageContent = {
    slug,
    category,
    isSafe: category === "safe",
    title: "",
    shortTitle: "",
    badge: "",
    titleBefore: "",
    titleHighlight: "",
    titleAfter: "",
    description: "",
    duration: "",
    credential: "",
    heroBullets: [],
    pricingFeatures: [],
    partnerTitle: "",
    partnerDescription: "",
    highlightBadge: "Course Highlights",
    highlightHeading: "Course Highlights",
    highlightItems: [],
    glanceTitle: "Course at a Glance",
    glanceRows: [],
    glanceCtaLabel: "Download Curriculum",
    overviewTitle: "",
    overviewDescription: "",
    overviewFeatures: [],
    overviewBadge: "Course Overview",
    curriculumTitle: "",
    curriculumDownloadLabel: "Download Curriculum",
    modules: [],
    batchesBadge: "Batch Schedule",
    batchesTitle: "Batch Schedule",
    aboutBadge: "About Certification",
    aboutTitle: "",
    aboutItems: [],
    objectivesBadge: "Learning Objectives",
    objectivesTitle: "",
    objectives: [],
    examGuide: { ...DEFAULT_EXAM_GUIDE, stats: [...DEFAULT_EXAM_GUIDE.stats] },
    test: { ...DEFAULT_TEST, avatars: [...DEFAULT_TEST.avatars], domains: [...DEFAULT_TEST.domains] },
    faqBadge: "Frequently Asked Questions",
    faqTitle: "FAQs",
    faqs: [],
    nextStepEyebrow: "TAKE THE NEXT STEP",
    nextStepTitleBefore: "Ready to Prepare for Your ",
    nextStepHighlight: "",
    nextStepTitleAfter: " Certification?",
    nextStepDescription: "",
    nextStepPrimaryLabel: "View Upcoming Batch",
    nextStepPrimaryHref: "#batches",
    nextStepSecondaryLabel: "Talk to Advisor",
    nextStepSecondaryHref: "/contact-us#enquiry",
    nextStepImage:
      "https://d8woh22woc6bf.cloudfront.net/courses/9a0c964c-2369-4fe2-8cf5-e776d3f4de41-original.webp",
    nextStepImageAlt: "Course advisor ready to help you enroll",
    sectionStatus: {},
  };
  return {
    page,
    offer: { ...FALLBACK_OFFER, batches: [...FALLBACK_OFFER.batches] },
    hero: defaultCourseHeroCms(),
    listingCard: {
      assured: { ...DEFAULT_COURSE_LISTING_CARD.assured },
      date: { ...DEFAULT_COURSE_LISTING_CARD.date },
      bonus: { ...DEFAULT_COURSE_LISTING_CARD.bonus },
      duration: { ...DEFAULT_COURSE_LISTING_CARD.duration },
      starIcon: DEFAULT_COURSE_LISTING_CARD.starIcon,
    },
    certificateImage: "/images/course-detail/certificate.png",
    certificateImageAlt: "Course completion certificate preview",
    certificateCtaLabel: "Connect With Us on LinkedIn",
    certificateLinkedinUrl: "https://www.linkedin.com/company/empiric-management-solutions/",
    certificateShareTitle: "",
    certificateShareMessage: "",
    seoDescription: "",
  };
}

/** Normalize admin/API contentJson into a CourseCmsPayload (with static defaults). */
export function parseCourseCmsPayload(
  raw: unknown,
  slug: string,
  options?: { fallback?: CourseCmsPayload },
): CourseCmsPayload {
  const fallback = options?.fallback ?? getStaticCourseCmsBundle(slug) ?? emptyCourseCmsPayload(slug);
  if (!isRecord(raw)) return fallback;

  if (isRecord(raw.page)) {
    const page = asPage(raw.page, fallback.page);
    return {
      page,
      offer: asOffer(raw.offer, fallback.offer),
      hero: asHero(raw.hero, heroForPage(page)),
      listingCard: parseCourseListingCard(raw.listingCard ?? fallback.listingCard),
      certificateImage: str(raw.certificateImage, fallback.certificateImage),
      certificateImageAlt: str(raw.certificateImageAlt, fallback.certificateImageAlt),
      certificateCtaLabel: str(raw.certificateCtaLabel, fallback.certificateCtaLabel),
      certificateLinkedinUrl: str(
        raw.certificateLinkedinUrl,
        fallback.certificateLinkedinUrl || "https://www.linkedin.com/company/empiric-management-solutions/",
      ),
      certificateShareTitle: str(raw.certificateShareTitle, fallback.certificateShareTitle || page.title),
      certificateShareMessage: str(
        raw.certificateShareMessage,
        fallback.certificateShareMessage ||
          `Proud to share my ${page.title} credential from Empiric Management Solutions!`,
      ),
      seoDescription: str(raw.seoDescription, fallback.seoDescription),
    };
  }

  if ("titleHighlight" in raw || "heroBullets" in raw || "modules" in raw) {
    const page = asPage(raw, fallback.page);
    return {
      page,
      offer: asOffer(raw.offer, fallback.offer),
      hero: asHero(raw.hero, heroForPage(page)),
      listingCard: parseCourseListingCard(raw.listingCard ?? fallback.listingCard),
      certificateImage: str(raw.certificateImage, fallback.certificateImage),
      certificateImageAlt: str(raw.certificateImageAlt, fallback.certificateImageAlt),
      certificateCtaLabel: str(raw.certificateCtaLabel, fallback.certificateCtaLabel),
      certificateLinkedinUrl: str(
        raw.certificateLinkedinUrl,
        fallback.certificateLinkedinUrl || "https://www.linkedin.com/company/empiric-management-solutions/",
      ),
      certificateShareTitle: str(raw.certificateShareTitle, fallback.certificateShareTitle || page.title),
      certificateShareMessage: str(
        raw.certificateShareMessage,
        fallback.certificateShareMessage ||
          `Proud to share my ${page.title} credential from Empiric Management Solutions!`,
      ),
      seoDescription: str(raw.seoDescription, fallback.seoDescription),
    };
  }

  return fallback;
}

export { str as cmsStr };
