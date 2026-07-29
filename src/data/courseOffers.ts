/**
 * Per-course commercial + schedule data (price, trainers, batches).
 * Kept separate from curriculum copy so each course page feels unique.
 */
import { resolveCourseSlug } from "@/data/courseIdentity";

export type CourseBatchOffer = {
  id: string;
  timingBadge: "Weekday" | "Weekend";
  dateRange: string;
  timeRange: string;
  modeLabel: string;
  batchTypeLabel: string;
  trainerName: string;
  /** Per-batch sale price (₹). Independent of course listing price. */
  price: number;
  /** Per-batch struck-through original price (₹). */
  originalPrice: number;
  /** Optional override — defaults to “EMI from ₹…/month” from price. */
  emiLabel?: string;
  /** Optional override — defaults to “Download Curriculum”. */
  downloadLabel?: string;
  /** Optional override — defaults to “Enroll Now”. */
  enrollLabel?: string;
};

export type CourseOffer = {
  /** Listing / hero card price (₹). Not applied to every batch. */
  price: number;
  originalPrice: number;
  examFeeBadge: string;
  /** Short perk shown on home/listing course cards */
  bonusLabel: string;
  weekdayTrainer: string;
  weekendTrainer: string;
  batches: CourseBatchOffer[];
  /**
   * Sidebar “Upcoming batch” card. When omitted, public UI falls back to the first running batch.
   */
  upcomingBatch?: {
    title?: string;
    timingBadge: string;
    dateRange: string;
    timeRange: string;
    modeLabel: string;
    batchTypeLabel: string;
    instructorName: string;
    price?: number;
    originalPrice?: number;
    emiLabel?: string;
    enrollLabel?: string;
    viewDatesLabel?: string;
  };
  shareHashtags: string;
  nextStepDescription: string;
};

function discountBadge(price: number, originalPrice: number): string {
  const pct = Math.round((1 - price / originalPrice) * 100);
  return `${pct}% OFF`;
}

function emiLabel(price: number): string {
  const monthly = Math.round(price / 6);
  return `EMI from ₹${monthly.toLocaleString("en-IN")}/month`;
}

/**
 * Market-style offer map for Empiric catalog.
 * Prices / trainers / dates vary by course length and certification track.
 */
export const COURSE_OFFERS_BY_SLUG: Record<string, CourseOffer> = {
  "ai-empowered-leading-safe-agilist-certification-training": {
    price: 38999,
    originalPrice: 71999,
    examFeeBadge: "Exam fee included",
    bonusLabel: "Exam fee included",
    weekdayTrainer: "Rajesh Iyer",
    weekendTrainer: "Priya Nair",
    shareHashtags: "#SAFe #SAFeAgilist #BusinessAgility",
    nextStepDescription:
      "Join an upcoming Leading SAFe® batch and prepare for the SAFe® Agilist exam with live coaching and mock practice.",
    batches: [
      {
        id: "batch-1",
        timingBadge: "Weekday",
        dateRange: "Aug 11 – Aug 12",
        timeRange: "IST 10:00 AM – 06:00 PM",
        modeLabel: "Online Classroom",
        batchTypeLabel: "Weekday Batch",
        trainerName: "Rajesh Iyer",
        price: 38999,
        originalPrice: 71999,
      },
      {
        id: "batch-2",
        timingBadge: "Weekend",
        dateRange: "Aug 22 – Aug 23",
        timeRange: "IST 09:30 AM – 05:30 PM",
        modeLabel: "Online Classroom",
        batchTypeLabel: "Weekend Batch",
        trainerName: "Priya Nair",
        price: 38999,
        originalPrice: 71999,
      },
    ],
  },
  "ai-empowered-safe-scrum-master-certification-training": {
    price: 36999,
    originalPrice: 68999,
    examFeeBadge: "Exam fee + 1 free retake",
    bonusLabel: "1 free exam retake",
    weekdayTrainer: "Ananya Krishnan",
    weekendTrainer: "Vikram Desai",
    shareHashtags: "#SAFe #ScrumMaster #SSM",
    nextStepDescription:
      "Pick a SAFe® Scrum Master batch that fits your calendar and start building facilitation and ART-support skills.",
    batches: [
      {
        id: "batch-1",
        timingBadge: "Weekday",
        dateRange: "Aug 13 – Aug 14",
        timeRange: "IST 10:00 AM – 06:00 PM",
        modeLabel: "Online Classroom",
        batchTypeLabel: "Weekday Batch",
        trainerName: "Ananya Krishnan",
        price: 36999,
        originalPrice: 68999,
      },
      {
        id: "batch-2",
        timingBadge: "Weekend",
        dateRange: "Aug 29 – Aug 30",
        timeRange: "IST 09:30 AM – 05:30 PM",
        modeLabel: "Online Classroom",
        batchTypeLabel: "Weekend Batch",
        trainerName: "Vikram Desai",
        price: 36999,
        originalPrice: 68999,
      },
    ],
  },
  "ai-empowered-safe-popm-certification-training": {
    price: 39999,
    originalPrice: 74999,
    examFeeBadge: "Exam fee included",
    bonusLabel: "Exam + mock tests",
    weekdayTrainer: "Meera Kapoor",
    weekendTrainer: "Rohan Mehta",
    shareHashtags: "#SAFe #POPM #ProductManagement",
    nextStepDescription:
      "Enroll in a POPM cohort to sharpen backlog prioritization, PI Planning, and customer-centric product delivery.",
    batches: [
      {
        id: "batch-1",
        timingBadge: "Weekday",
        dateRange: "Aug 18 – Aug 19",
        timeRange: "IST 10:00 AM – 06:00 PM",
        modeLabel: "Online Classroom",
        batchTypeLabel: "Weekday Batch",
        trainerName: "Meera Kapoor",
        price: 39999,
        originalPrice: 74999,
      },
      {
        id: "batch-2",
        timingBadge: "Weekend",
        dateRange: "Sep 5 – Sep 6",
        timeRange: "IST 09:30 AM – 05:30 PM",
        modeLabel: "Online Classroom",
        batchTypeLabel: "Weekend Batch",
        trainerName: "Rohan Mehta",
        price: 39999,
        originalPrice: 74999,
      },
    ],
  },
  "pmp-certification-training": {
    price: 27999,
    originalPrice: 54999,
    examFeeBadge: "35 PMI Contact Hours included",
    bonusLabel: "35 Contact Hours",
    weekdayTrainer: "Surya R Gandi",
    weekendTrainer: "Neha Malhotra",
    shareHashtags: "#PMP #ProjectManagement #PMI",
    nextStepDescription:
      "Choose a 35-hour PMP® cohort with mock exams and application guidance tailored to your experience profile.",
    batches: [
      {
        id: "batch-1",
        timingBadge: "Weekday",
        dateRange: "Aug 11 – Aug 15",
        timeRange: "IST 07:00 PM – 11:00 PM",
        modeLabel: "Online Classroom",
        batchTypeLabel: "Weekday Evening Batch",
        trainerName: "Surya R Gandi",
        price: 27999,
        originalPrice: 54999,
      },
      {
        id: "batch-2",
        timingBadge: "Weekend",
        dateRange: "Aug 22 – Aug 23 & Aug 29 – Aug 30",
        timeRange: "IST 09:30 AM – 05:30 PM",
        modeLabel: "Online Classroom",
        batchTypeLabel: "Weekend Batch",
        trainerName: "Neha Malhotra",
        price: 27999,
        originalPrice: 54999,
      },
    ],
  },
  "disciplined-agile-leadership-dal-certification-training": {
    price: 32999,
    originalPrice: 59999,
    examFeeBadge: "PMI DAL® credential pathway included",
    bonusLabel: "Leadership labs",
    weekdayTrainer: "Michael Carter",
    weekendTrainer: "Amara Singh",
    shareHashtags: "#DisciplinedAgile #DAL #AgileLeadership",
    nextStepDescription:
      "Join a DAL® leadership workshop to practice enterprise agility decisions with real transformation scenarios.",
    batches: [
      {
        id: "batch-1",
        timingBadge: "Weekday",
        dateRange: "Aug 20 – Aug 21",
        timeRange: "IST 10:00 AM – 06:00 PM",
        modeLabel: "Online Classroom",
        batchTypeLabel: "Weekday Batch",
        trainerName: "Michael Carter",
        price: 32999,
        originalPrice: 59999,
      },
      {
        id: "batch-2",
        timingBadge: "Weekend",
        dateRange: "Sep 12 – Sep 13",
        timeRange: "IST 09:30 AM – 05:30 PM",
        modeLabel: "Online Classroom",
        batchTypeLabel: "Weekend Batch",
        trainerName: "Amara Singh",
        price: 32999,
        originalPrice: 59999,
      },
    ],
  },
  "disciplined-agile-foundations-daf-certification-training": {
    price: 29999,
    originalPrice: 54999,
    examFeeBadge: "PMI DAF® credential pathway included",
    bonusLabel: "Practice assessments",
    weekdayTrainer: "Daniel Osei",
    weekendTrainer: "Elena Fischer",
    shareHashtags: "#DisciplinedAgile #DAF #AgileFoundations",
    nextStepDescription:
      "Start with DAF® to build a strong Disciplined Agile foundation before advancing into leadership pathways.",
    batches: [
      {
        id: "batch-1",
        timingBadge: "Weekday",
        dateRange: "Aug 25 – Aug 26",
        timeRange: "IST 10:00 AM – 06:00 PM",
        modeLabel: "Online Classroom",
        batchTypeLabel: "Weekday Batch",
        trainerName: "Daniel Osei",
        price: 29999,
        originalPrice: 54999,
      },
      {
        id: "batch-2",
        timingBadge: "Weekend",
        dateRange: "Sep 19 – Sep 20",
        timeRange: "IST 09:30 AM – 05:30 PM",
        modeLabel: "Online Classroom",
        batchTypeLabel: "Weekend Batch",
        trainerName: "Elena Fischer",
        price: 29999,
        originalPrice: 54999,
      },
    ],
  },
  "kanban-system-design-ksd-certification-training": {
    price: 34999,
    originalPrice: 62999,
    examFeeBadge: "KSD certification fee included",
    bonusLabel: "Cert fee included",
    weekdayTrainer: "James Okafor",
    weekendTrainer: "Cristina Shuval",
    shareHashtags: "#Kanban #KSD #LeanFlow",
    nextStepDescription:
      "Reserve a Kanban System Design seat to practice board design, WIP limits, and flow metrics with an AKT.",
    batches: [
      {
        id: "batch-1",
        timingBadge: "Weekday",
        dateRange: "Aug 14 – Aug 15",
        timeRange: "IST 10:00 AM – 06:00 PM",
        modeLabel: "Online Classroom",
        batchTypeLabel: "Weekday Batch",
        trainerName: "James Okafor",
        price: 34999,
        originalPrice: 62999,
      },
      {
        id: "batch-2",
        timingBadge: "Weekend",
        dateRange: "Sep 5 – Sep 6",
        timeRange: "IST 09:30 AM – 05:30 PM",
        modeLabel: "Online Classroom",
        batchTypeLabel: "Weekend Batch",
        trainerName: "Cristina Shuval",
        price: 34999,
        originalPrice: 62999,
      },
    ],
  },
  "scrum-better-with-kanban-sbk-certification-training": {
    price: 21999,
    originalPrice: 39999,
    examFeeBadge: "SBK credential fee included",
    bonusLabel: "Credential included",
    weekdayTrainer: "Priya Nair",
    weekendTrainer: "Vikram Desai",
    shareHashtags: "#Scrum #Kanban #SBK",
    nextStepDescription:
      "Book the one-day SBK workshop to improve Scrum team flow with WIP limits, metrics, and Kanban practices.",
    batches: [
      {
        id: "batch-1",
        timingBadge: "Weekday",
        dateRange: "Aug 16",
        timeRange: "IST 10:00 AM – 06:00 PM",
        modeLabel: "Online Classroom",
        batchTypeLabel: "Weekday Batch",
        trainerName: "Priya Nair",
        price: 21999,
        originalPrice: 39999,
      },
      {
        id: "batch-2",
        timingBadge: "Weekend",
        dateRange: "Aug 30",
        timeRange: "IST 09:30 AM – 05:30 PM",
        modeLabel: "Online Classroom",
        batchTypeLabel: "Weekend Batch",
        trainerName: "Vikram Desai",
        price: 21999,
        originalPrice: 39999,
      },
    ],
  },
  "agile-coaching-icp-acc-certification-training": {
    price: 44999,
    originalPrice: 79999,
    examFeeBadge: "ICP-ACC awarded on completion",
    bonusLabel: "No exam required",
    weekdayTrainer: "Amara Singh",
    weekendTrainer: "Rohan Mehta",
    shareHashtags: "#ICPACC #AgileCoaching #ICAgile",
    nextStepDescription:
      "Join a 3-day ICP-ACC cohort for hands-on coaching practice, facilitation labs, and ICAgile credentialing.",
    batches: [
      {
        id: "batch-1",
        timingBadge: "Weekday",
        dateRange: "Aug 18 – Aug 20",
        timeRange: "IST 10:00 AM – 06:00 PM",
        modeLabel: "Online Classroom",
        batchTypeLabel: "Weekday Batch",
        trainerName: "Amara Singh",
        price: 44999,
        originalPrice: 79999,
      },
      {
        id: "batch-2",
        timingBadge: "Weekend",
        dateRange: "Sep 11 – Sep 13",
        timeRange: "IST 09:30 AM – 05:30 PM",
        modeLabel: "Online Classroom",
        batchTypeLabel: "Weekend Batch",
        trainerName: "Rohan Mehta",
        price: 44999,
        originalPrice: 79999,
      },
    ],
  },
};

export const FALLBACK_OFFER: CourseOffer = {
  price: 34999,
  originalPrice: 64999,
  examFeeBadge: "Certification pathway included",
  bonusLabel: "Live mentoring",
  weekdayTrainer: "Empiric Faculty",
  weekendTrainer: "Empiric Faculty",
  shareHashtags: "#Certification #Learning",
  nextStepDescription:
    "Explore upcoming live batches or speak with a course advisor to find the right schedule for your goals.",
  batches: [
    {
      id: "batch-1",
      timingBadge: "Weekday",
      dateRange: "Aug 11 – Aug 12",
      timeRange: "IST 10:00 AM – 06:00 PM",
      modeLabel: "Online Classroom",
      batchTypeLabel: "Weekday Batch",
      trainerName: "Empiric Faculty",
        price: 34999,
        originalPrice: 64999,
    },
    {
      id: "batch-2",
      timingBadge: "Weekend",
      dateRange: "Aug 22 – Aug 23",
      timeRange: "IST 09:30 AM – 05:30 PM",
      modeLabel: "Online Classroom",
      batchTypeLabel: "Weekend Batch",
      trainerName: "Empiric Faculty",
        price: 34999,
        originalPrice: 64999,
    },
  ],
};

export function getCourseOffer(slug: string): CourseOffer {
  return COURSE_OFFERS_BY_SLUG[resolveCourseSlug(slug)] ?? FALLBACK_OFFER;
}

const MONTH_FULL: Record<string, string> = {
  Jan: "January",
  Feb: "February",
  Mar: "March",
  Apr: "April",
  May: "May",
  Jun: "June",
  Jul: "July",
  Aug: "August",
  Sep: "September",
  Oct: "October",
  Nov: "November",
  Dec: "December",
};

/** Card date from the next batch start, e.g. "Aug 11 – Aug 12" → "11 August 2026". */
export function getCourseListingDate(slug: string, year = 2026): string {
  const offer = getCourseOffer(slug);
  const range = offer.batches[0]?.dateRange ?? "";
  const match = range.match(
    /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2})/,
  );
  if (!match) return range || "Upcoming";
  return `${match[2]} ${MONTH_FULL[match[1]]} ${year}`;
}

export function buildCourseBatchesSection(
  slug: string,
  offerOverride?: CourseOffer,
  section?: { badge?: string; title?: string },
) {
  const offer = offerOverride ?? getCourseOffer(slug);

  return {
    badge: section?.badge || "Batch Schedule",
    title: section?.title || "Running Batches",
    batches: offer.batches.map((batch) => {
      const price = Number.isFinite(batch.price) ? batch.price : offer.price;
      const originalPrice = Number.isFinite(batch.originalPrice)
        ? batch.originalPrice
        : offer.originalPrice;
      return {
        ...batch,
        discountBadge: discountBadge(price, originalPrice),
        price,
        originalPrice,
        emiLabel: batch.emiLabel?.trim() || emiLabel(price),
        downloadLabel: batch.downloadLabel?.trim() || "Download Curriculum",
        downloadHref: "#curriculum-download",
        enrollLabel: batch.enrollLabel?.trim() || "Enroll Now",
        enrollHref: "#enroll",
      };
    }),
  };
}

function toSummaryTimeRange(timeRange: string): string {
  if (timeRange.startsWith("IST ")) {
    return `${timeRange.slice(4)} IST`;
  }
  return timeRange;
}

export function buildCourseBatchSummary(slug: string, offerOverride?: CourseOffer) {
  const offer = offerOverride ?? getCourseOffer(slug);
  const first = offer.batches[0];
  const upcoming = offer.upcomingBatch;
  const price =
    (typeof upcoming?.price === "number" && Number.isFinite(upcoming.price)
      ? upcoming.price
      : undefined) ??
    (typeof first?.price === "number" && Number.isFinite(first.price) ? first.price : undefined) ??
    offer.price;
  const originalPrice =
    (typeof upcoming?.originalPrice === "number" && Number.isFinite(upcoming.originalPrice)
      ? upcoming.originalPrice
      : undefined) ??
    (typeof first?.originalPrice === "number" && Number.isFinite(first.originalPrice)
      ? first.originalPrice
      : undefined) ??
    offer.originalPrice;

  return {
    title: upcoming?.title?.trim() || "Upcoming batch",
    timingBadge: upcoming?.timingBadge || first?.timingBadge || "Weekday",
    discountBadge: discountBadge(price, originalPrice),
    dateRange: upcoming?.dateRange || first?.dateRange || "Upcoming",
    timeRange: toSummaryTimeRange(
      upcoming?.timeRange || first?.timeRange || "IST 10:00 AM – 06:00 PM",
    ),
    modeLabel: upcoming?.modeLabel || first?.modeLabel || "Online Classroom",
    batchTypeLabel: upcoming?.batchTypeLabel || first?.batchTypeLabel || "Weekday Batch",
    instructorName:
      upcoming?.instructorName || first?.trainerName || offer.weekdayTrainer,
    price,
    originalPrice,
    emiLabel: upcoming?.emiLabel?.trim() || emiLabel(price),
    enrollLabel: upcoming?.enrollLabel?.trim() || "Enroll Now",
    enrollHref: "#enroll",
    viewDatesLabel: upcoming?.viewDatesLabel?.trim() || "View all Schedules",
    viewDatesHref: "#batches",
  };
}
