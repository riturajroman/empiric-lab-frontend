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
  /** ISO date (YYYY-MM-DD) — drives nearest-batch sidebar pick + sorting. */
  startDate?: string;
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
  }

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

/** Parse batch start into a timestamp for sorting (startDate preferred). */
export function batchStartMs(batch: { startDate?: string; dateRange?: string }): number {
  if (batch.startDate) {
    const t = new Date(`${batch.startDate}T00:00:00`).getTime();
    if (!Number.isNaN(t)) return t;
  }
  const range = batch.dateRange ?? "";
  const match = range.match(
    /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2})/,
  );
  if (!match) return Number.POSITIVE_INFINITY;
  const monthIdx = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].indexOf(
    match[1],
  );
  const year = new Date().getFullYear();
  const t = new Date(year, monthIdx, Number(match[2])).getTime();
  return Number.isNaN(t) ? Number.POSITIVE_INFINITY : t;
}

/** Nearest future batch; if all past, nearest overall. */
export function pickSidebarBatch(batches: CourseBatchOffer[]): CourseBatchOffer | null {
  if (!batches.length) return null;
  const now = Date.now();
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const todayMs = startOfToday.getTime();

  const sorted = [...batches].sort((a, b) => batchStartMs(a) - batchStartMs(b));
  const future = sorted.find((b) => batchStartMs(b) >= todayMs);
  return future ?? sorted[sorted.length - 1] ?? null;
}

export function buildCourseBatchesSection(
  slug: string,
  offerOverride?: CourseOffer,
  section?: { badge?: string; title?: string },
) {
  const offer = offerOverride ?? getCourseOffer(slug);
  const sidebar = pickSidebarBatch(offer.batches);
  const sidebarId = sidebar?.id;

  const mapped = offer.batches
    .filter((batch) => batch.id !== sidebarId)
    .sort((a, b) => batchStartMs(a) - batchStartMs(b))
    .map((batch) => {
      const price = Number.isFinite(batch.price) ? batch.price : offer.price;
      const originalPrice = Number.isFinite(batch.originalPrice)
        ? batch.originalPrice
        : offer.originalPrice;
      return {
        ...batch,
        startDate: batch.startDate || "",
        discountBadge: discountBadge(price, originalPrice),
        price,
        originalPrice,
        emiLabel: batch.emiLabel?.trim() || emiLabel(price),
        downloadLabel: batch.downloadLabel?.trim() || "Download Curriculum",
        downloadHref: "#curriculum-download",
        enrollLabel: batch.enrollLabel?.trim() || "Enroll Now",
        enrollHref: "/checkout",
      };
    });

  return {
    badge: section?.badge || "Batch Schedule",
    title: section?.title || "Batch Schedule",
    batches: mapped,
    sidebarBatchId: sidebarId || "",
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
  const sidebar = pickSidebarBatch(offer.batches);
  const first = offer.batches[0];
  const source = sidebar ?? first;
  const price =
    (typeof source?.price === "number" && Number.isFinite(source.price) ? source.price : undefined) ??
    offer.price;
  const originalPrice =
    (typeof source?.originalPrice === "number" && Number.isFinite(source.originalPrice)
      ? source.originalPrice
      : undefined) ?? offer.originalPrice;

  return {
    id: source?.id || "",
    title: "Upcoming batch",
    timingBadge: source?.timingBadge || "Weekday",
    discountBadge: discountBadge(price, originalPrice),
    dateRange: source?.dateRange || "Upcoming",
    timeRange: toSummaryTimeRange(source?.timeRange || "IST 10:00 AM – 06:00 PM"),
    modeLabel: source?.modeLabel || "Online Classroom",
    batchTypeLabel: source?.batchTypeLabel || "Weekday Batch",
    instructorName: source?.trainerName || offer.weekdayTrainer,
    price,
    originalPrice,
    emiLabel: source?.emiLabel?.trim() || emiLabel(price),
    enrollLabel: source?.enrollLabel?.trim() || "Enroll Now",
    enrollHref: "/checkout",
    viewDatesLabel: "View all Schedules",
    viewDatesHref: "#batches",
    startDate: source?.startDate || "",
  };
}
