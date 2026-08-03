/**
 * Full CourseHeroSection CMS shape — mirrors what `getCourseHeroData` assembles.
 * Defaults match the previous hardcoded chrome so design stays identical until edited.
 */
import type {
  CourseInfoItem,
  CoursePartnerStrip,
  CourseTrustBarData,
} from "@/types/courses";

export type CourseHeroPricingChrome = {
  image: string;
  imageAlt: string;
  liveBadge: string;
  feeLabel: string;
  ctaLabel: string;
  ctaHref: string;
  noPrereqLabel: string;
  advisorLabel: string;
};

/** @deprecated Kept in contentJson for backward compatibility; no longer rendered. */
export type CourseHeroGuaranteeCms = {
  guaranteeTitle: string;
  guaranteeDescription: string;
  partnerTitle: string;
  partnerDescription: string;
  /** Right badge (SAFe Provided by Scaled Agile) */
  badgeTitle: string;
  badgeEyebrow: string;
  badgeSubtitle: string;
  partnerLogoAlt: string;
  /** Optional image instead of the text badge */
  partnerLogoImage?: string;
};

export type CourseHeroCms = {
  infoItems: CourseInfoItem[];
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  pricingCard: CourseHeroPricingChrome;
  /** Partner logos (max 2) + copy under breadcrumbs. */
  partnerStrip: CoursePartnerStrip;
  /** Metrics use `trustBar.stats` (value + label). Logos/trustedLabel are unused on the public page. */
  trustBar: CourseTrustBarData;
  /** @deprecated Unused on the public page; retained so old contentJson still parses. */
  guaranteeBar: CourseHeroGuaranteeCms;
};

/** Admin Hero sub-sections — mirrors `contentJson.hero` groups (CMS contract, not page chrome). */
export const COURSE_HERO_ADMIN_SECTIONS = [
  {
    id: "left",
    label: "Left content",
    hint: "Partner logos/copy, title, description, info grid, CTAs, bullets, and hero metrics",
  },
  {
    id: "pricing",
    label: "Pricing card",
    hint: "Right card image, price, features — not the inquiry form",
  },
] as const;

/** Default rating / learners lines shown under the hero left column. */
export const DEFAULT_HERO_METRICS = [
  {
    id: "rating",
    icon: "lucide:star",
    tone: "purple" as const,
    value: "4.9/5",
    label: "learner rating",
    showStars: true,
  },
  {
    id: "learners",
    icon: "lucide:users",
    tone: "purple" as const,
    value: "10,000+",
    label: "learners worldwide",
  },
];

/** Upsert Duration / Credential rows in the info grid when the top-level fields change. */
export function syncDurationCredentialIntoInfoItems(
  infoItems: CourseInfoItem[],
  duration: string,
  credential: string,
): CourseInfoItem[] {
  const catalog = defaultCourseHeroCms(duration, credential).infoItems;
  let next = infoItems.map((item) => ({ ...item }));

  for (const kind of ["duration", "credential"] as const) {
    const template = catalog.find((item) => item.id === kind)!;
    const value = kind === "duration" ? duration : credential;
    const idx = next.findIndex(
      (item) =>
        item.id === kind || item.label.trim().toLowerCase() === template.label.toLowerCase(),
    );
    if (idx >= 0) {
      next[idx] = { ...next[idx], id: kind, value };
    } else {
      next.push({ ...template, value });
    }
  }

  return next;
}

/** Pull duration/credential values back from info-grid edits into page fields. */
export function durationCredentialFromInfoItems(infoItems: CourseInfoItem[]): {
  duration?: string;
  credential?: string;
} {
  const durationItem = infoItems.find(
    (item) => item.id === "duration" || item.label.trim().toLowerCase() === "duration",
  );
  const credentialItem = infoItems.find(
    (item) => item.id === "credential" || item.label.trim().toLowerCase() === "credential",
  );
  return {
    ...(durationItem ? { duration: durationItem.value } : {}),
    ...(credentialItem ? { credential: credentialItem.value } : {}),
  };
}

function isHeroMetricStat(item: { id: string; label: string; value: string }): boolean {
  const id = item.id.toLowerCase();
  const label = item.label.toLowerCase();
  const value = item.value.toLowerCase();
  if (id === "mode" || id === "live") return false;
  if (value === "live" && /instructor/.test(label)) return false;
  if (/instructor-led/.test(label)) return false;
  return true;
}

/** Keep rating/learners metrics; fall back to defaults when none are usable. */
export function ensureHeroMetricsStats(
  stats: CourseTrustBarData["stats"],
): CourseTrustBarData["stats"] {
  const usable = stats.filter(isHeroMetricStat).slice(0, 2);
  return usable.length > 0 ? usable : DEFAULT_HERO_METRICS.map((stat) => ({ ...stat }));
}

export type CourseHeroAdminSectionId = (typeof COURSE_HERO_ADMIN_SECTIONS)[number]["id"];

/** Keep readable gaps between title parts without relying on trailing spaces in CMS fields. */
export function courseTitleGap(left: string, right: string): string {
  if (!left || !right) return "";
  if (/\s$/.test(left) || /^\s/.test(right)) return "";
  if (/[([{]$/.test(left) || /^[)\]}.,;:!?]/.test(right)) return "";
  const l = left[left.length - 1]!;
  const r = right[0]!;
  if (/\w/.test(l) && (/[\w(]/.test(r) || r === "(")) return " ";
  return "";
}

export function formatCourseTitleParts(before: string, highlight: string, after: string): string {
  return `${before}${courseTitleGap(before, highlight)}${highlight}${courseTitleGap(highlight, after)}${after}`;
}

/** Exact previous hardcoded hero chrome from `courses.ts` (pre-CMS). */
export function defaultCourseHeroCms(
  duration = "2 Days",
  credential = "Certification",
  partnerTitle = "Official Partner",
  partnerDescription = "Delivered by experienced industry instructors.",
  partnerAccent = "Official certification course",
): CourseHeroCms {
  return {
    infoItems: [
      { id: "duration", icon: "lucide:clock", tone: "purple", label: "Duration", value: duration },
      { id: "format", icon: "lucide:monitor", tone: "orange", label: "Format", value: "Live Online" },
      { id: "learning", icon: "lucide:user", tone: "blue", label: "Learning", value: "Instructor-led" },
      { id: "credential", icon: "lucide:shield-check", tone: "teal", label: "Credential", value: credential },
    ],
    primaryCta: { label: "View Upcoming Dates", href: "#upcoming-dates" },
    secondaryCta: { label: "Download Course Brochure", href: "#brochure" },
    pricingCard: {
      image: "/images/course-detail/hero.jpg",
      imageAlt: "Professional reviewing analytics during live training",
      liveBadge: "LIVE, PRACTITIONER-LED TRAINING",
      feeLabel: "COURSE FEE",
      ctaLabel: "Check Schedule & Enroll",
      ctaHref: "#enroll",
      noPrereqLabel: "No prerequisites required",
      advisorLabel: "Advisor support available",
    },
    partnerStrip: {
      logos: [],
      accentText: partnerAccent,
      title: partnerTitle,
    },
    trustBar: {
      stats: DEFAULT_HERO_METRICS.map((stat) => ({ ...stat })),
      trustedLabel: "The most trusted certification by leading organizations",
      logos: [
        { id: "intel", name: "Intel", src: "/images/course-detail/trust/intel.png" },
        { id: "dell", name: "Dell", src: "/images/course-detail/trust/dell.png" },
        { id: "cisco", name: "Cisco", src: "/images/course-detail/trust/cisco.png" },
        { id: "siemens", name: "Siemens", src: "/images/course-detail/trust/siemens.png" },
      ],
    },
    guaranteeBar: {
      guaranteeTitle: "7-Day Learning Guarantee",
      guaranteeDescription: "Not satisfied? Get a full refund within 7 days of your purchase.",
      partnerTitle,
      partnerDescription,
      badgeTitle: "SAFe",
      badgeEyebrow: "Provided by",
      badgeSubtitle: "Scaled Agile",
      partnerLogoAlt: partnerTitle,
    },
  };
}
