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
  /** ISO date (YYYY-MM-DD) — batch start date. */
  startDate?: string;
  /** ISO date (YYYY-MM-DD) — batch end date. */
  endDate?: string;
  /** When true, shows ✓ Batch Guaranteed badge in place of early bird offer. */
  batchGuaranteed?: boolean;
  /** Per-batch early bird sale price (₹). When active, shown as discounted price. */
  price: number;
  /** Per-batch original / actual course price (₹) — shown when early bird expires. */
  originalPrice: number;
  /**
   * ISO date (YYYY-MM-DD) — last day the early bird price is valid.
   * After this date the early bird offer is removed.
   */
  earlyBirdEndDate?: string | null;
  /**
   * Maximum number of seats at the early bird price.
   * When this many enrolments are reached the early bird price is removed.
   */
  earlyBirdMaxUsers?: number | null;
  /** Optional override — defaults to “EMI from ₹…/month” from price. */
  emiLabel?: string;
  /** Optional override — defaults to “Download Curriculum”. */
  downloadLabel?: string;
  /** Optional override — defaults to “Enroll Now”. */
  enrollLabel?: string;
};

export type CourseOffer = {
  /** Listing / hero card price (₹). Not applied to every batch. */
  price?: number | null;
  originalPrice?: number | null;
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

export const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/** Format Start Date + End Date cleanly into display range (e.g. "Sep 12 – Sep 13"). */
export function formatBatchDateRange(
  startDate?: string,
  endDate?: string,
  fallbackRange?: string,
): string {
  if (startDate) {
    const sParts = startDate.split("-").map(Number);
    if (sParts.length === 3 && sParts[1] >= 1 && sParts[1] <= 12) {
      const sMonth = MONTHS_SHORT[sParts[1] - 1];
      const sDay = String(sParts[2]).padStart(2, "0");
      if (endDate) {
        const eParts = endDate.split("-").map(Number);
        if (eParts.length === 3 && eParts[1] >= 1 && eParts[1] <= 12) {
          const eMonth = MONTHS_SHORT[eParts[1] - 1];
          const eDay = String(eParts[2]).padStart(2, "0");
          if (sMonth === eMonth && sDay === eDay) {
            return `${sMonth} ${sDay}`;
          }
          if (sMonth === eMonth) {
            return `${sMonth} ${sDay} – ${sMonth} ${eDay}`;
          }
          return `${sMonth} ${sDay} – ${eMonth} ${eDay}`;
        }
      }
      return `${sMonth} ${sDay}`;
    }
  }
  return fallbackRange?.trim() || "Upcoming";
}

/** Automatically extract/infer ISO endDate from legacy dateRange strings if endDate is missing. */
export function inferEndDateFromRange(
  startDate?: string,
  dateRange?: string,
): string | undefined {
  if (!startDate) return undefined;
  if (!dateRange) return startDate;
  const sParts = startDate.split("-").map(Number);
  if (sParts.length !== 3) return undefined;
  const year = sParts[0];

  const cleaned = dateRange.replace(/\s+/g, " ").trim();

  // Pattern 1: "Sep 12 – Sep 13" or "Sep 5 – Sep 27" or "Oct 10 – Nov 1"
  const matchTwoMonths = cleaned.match(
    /([A-Za-z]{3})\s+(\d{1,2})\s*[-–—]\s*([A-Za-z]{3})\s+(\d{1,2})/,
  );
  if (matchTwoMonths) {
    const endMonthIdx = MONTHS_SHORT.findIndex(
      (m) => m.toLowerCase() === matchTwoMonths[3].toLowerCase(),
    );
    if (endMonthIdx >= 0) {
      const endDay = String(matchTwoMonths[4]).padStart(2, "0");
      const endMonth = String(endMonthIdx + 1).padStart(2, "0");
      return `${year}-${endMonth}-${endDay}`;
    }
  }

  // Pattern 2: "Sep 12 – 13" or "Sep 12-13"
  const matchSameMonth = cleaned.match(
    /([A-Za-z]{3})\s+(\d{1,2})\s*[-–—]\s*(\d{1,2})/,
  );
  if (matchSameMonth) {
    const monthIdx = MONTHS_SHORT.findIndex(
      (m) => m.toLowerCase() === matchSameMonth[1].toLowerCase(),
    );
    if (monthIdx >= 0) {
      const endDay = String(matchSameMonth[3]).padStart(2, "0");
      const month = String(monthIdx + 1).padStart(2, "0");
      return `${year}-${month}-${endDay}`;
    }
  }

  // Pattern 3: "12-13 Sep" or "12 – 13 Sep" or "25-28 Sep"
  const matchDayRangeMonth = cleaned.match(
    /(\d{1,2})\s*[-–—]\s*(\d{1,2})\s+([A-Za-z]{3})/,
  );
  if (matchDayRangeMonth) {
    const monthIdx = MONTHS_SHORT.findIndex(
      (m) => m.toLowerCase() === matchDayRangeMonth[3].toLowerCase(),
    );
    if (monthIdx >= 0) {
      const endDay = String(matchDayRangeMonth[2]).padStart(2, "0");
      const month = String(monthIdx + 1).padStart(2, "0");
      return `${year}-${month}-${endDay}`;
    }
  }

  // Pattern 4: "5 Sep-27 Sep" or "5 Sep – 27 Sep" or "10 Oct - 1 Nov"
  const matchDayMonthRange = cleaned.match(
    /(\d{1,2})\s+([A-Za-z]{3})\s*[-–—]\s*(\d{1,2})\s+([A-Za-z]{3})/,
  );
  if (matchDayMonthRange) {
    const endMonthIdx = MONTHS_SHORT.findIndex(
      (m) => m.toLowerCase() === matchDayMonthRange[4].toLowerCase(),
    );
    if (endMonthIdx >= 0) {
      const endDay = String(matchDayMonthRange[3]).padStart(2, "0");
      const endMonth = String(endMonthIdx + 1).padStart(2, "0");
      return `${year}-${endMonth}-${endDay}`;
    }
  }

  return startDate;
}

/** Automatically extract/infer ISO startDate from legacy dateRange strings if startDate is missing. */
export function inferStartDateFromRange(
  dateRange?: string,
  defaultYear?: number,
): string | undefined {
  if (!dateRange) return undefined;
  const cleaned = dateRange.replace(/\s+/g, " ").trim();
  if (cleaned.toLowerCase() === "upcoming") return undefined;

  const year = defaultYear || new Date().getFullYear();

  // Pattern 1: "Sep 12 – Sep 13" or "Sep 5 – Sep 27" or "Sep 12-13" or "September 28 - 30"
  const matchMonthFirst = cleaned.match(
    /^([A-Za-z]{3,})\s+(\d{1,2})/i,
  );
  if (matchMonthFirst) {
    const prefix = matchMonthFirst[1].toLowerCase().slice(0, 3);
    const monthIdx = MONTHS_SHORT.findIndex(
      (m) => m.toLowerCase() === prefix,
    );
    if (monthIdx >= 0) {
      const day = String(matchMonthFirst[2]).padStart(2, "0");
      const month = String(monthIdx + 1).padStart(2, "0");
      return `${year}-${month}-${day}`;
    }
  }

  // Pattern 2: "12-13 Sep" or "12 – 13 Sep" or "5 Sep – 27 Sep" or "4 October"
  const matchDayFirst = cleaned.match(
    /^(\d{1,2})(?:\s*[-–—]\s*\d{1,2})?\s+([A-Za-z]{3,})/i,
  );
  if (matchDayFirst) {
    const prefix = matchDayFirst[2].toLowerCase().slice(0, 3);
    const monthIdx = MONTHS_SHORT.findIndex(
      (m) => m.toLowerCase() === prefix,
    );
    if (monthIdx >= 0) {
      const day = String(matchDayFirst[1]).padStart(2, "0");
      const month = String(monthIdx + 1).padStart(2, "0");
      return `${year}-${month}-${day}`;
    }
  }

  return undefined;
}

/**
 * Check whether a batch has finished/expired in local time.
 * Automatically moves every batch to Archived at 00:00 (midnight) when its start date begins.
 * Example: If the batch start date is 4 October, archive it at 00:00 on 4 October,
 * immediately when 3 October ends and 4 October begins.
 */
export function isBatchExpired(batch?: {
  startDate?: string;
  endDate?: string;
  dateRange?: string;
} | null): boolean {
  if (!batch) return false;

  const dateStr =
    batch.startDate?.trim() ||
    inferStartDateFromRange(batch.dateRange) ||
    batch.endDate?.trim();

  if (dateStr) {
    const parts = dateStr.split("-").map(Number);
    if (parts.length === 3 && parts.every((p) => Number.isFinite(p))) {
      // Midnight (00:00:00.000) when start date begins
      const start = new Date(parts[0], parts[1] - 1, parts[2], 0, 0, 0, 0);
      const now = new Date();
      return now.getTime() >= start.getTime();
    }
  }

  // Fallback if startDate was not in YYYY-MM-DD format
  const startMs = batchStartMs(batch);
  if (Number.isFinite(startMs)) {
    const now = new Date();
    return now.getTime() >= startMs;
  }

  return false;
}

/**
 * Returns true when the early bird offer is currently active.
 * Active when: price < originalPrice AND (no end date OR today <= end date) AND (no max users OR max users > 0).
 */
export function isEarlyBirdActive(
  price: number,
  originalPrice: number,
  earlyBirdEndDate?: string | null,
  earlyBirdMaxUsers?: number | null,
): boolean {
  if (!Number.isFinite(price) || !Number.isFinite(originalPrice)) return false;
  if (price >= originalPrice) return false;
  // If max users is set and has reached 0 or less, early bird is exhausted
  if (earlyBirdMaxUsers !== undefined && earlyBirdMaxUsers !== null && earlyBirdMaxUsers <= 0) {
    return false;
  }
  // Check date: end date is inclusive (valid through end of that day)
  if (earlyBirdEndDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const parts = earlyBirdEndDate.split("-").map(Number);
    if (parts.length === 3) {
      const end = new Date(parts[0], parts[1] - 1, parts[2]);
      end.setHours(23, 59, 59, 999);
      if (today.getTime() > end.getTime()) return false;
    }
  }
  return true;
}

/** Compute default early bird end date (10 days before course start date). */
export function computeEarlyBirdEndDate(startDate?: string): string | null {
  if (!startDate) return null;
  const parts = startDate.split("-").map(Number);
  if (parts.length !== 3) return null;
  const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  d.setUTCDate(d.getUTCDate() - 10);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Generate a deterministic pseudo-random number of seats between 5 and 10. */
export function getDeterministicMaxUsers(seedStr: string = "", idx: number = 0): number {
  let hash = idx * 17 + 7;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) & 0xffffffff;
  }
  return 5 + (Math.abs(hash) % 6);
}

export function discountBadge(price: number, originalPrice: number): string {
  const pct = Math.round((1 - price / originalPrice) * 100);
  return `${pct}% OFF · Early Bird Offer`;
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
  "agile-coaching-icp-acc-certification-training": {
      "price": 27000,
      "batches": [
          {
              "id": "batch-1",
              "price": 27000,
              "emiLabel": "",
              "dateRange": "Sep 21 – Sep 23",
              "modeLabel": "Online Classroom",
              "startDate": "2026-09-21",
              "timeRange": "09:00 AM – 06:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekday",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 38999,
              "batchTypeLabel": "Weekday Batch"
          },
          {
              "id": "batch-2",
              "price": 27000,
              "emiLabel": "",
              "dateRange": "Oct 23 – Oct 25",
              "modeLabel": "Online Classroom",
              "startDate": "2026-10-23",
              "timeRange": "09:00 AM – 06:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 38999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-3",
              "price": 27000,
              "emiLabel": "",
              "dateRange": "Nov 20 – Nov 22",
              "modeLabel": "Online Classroom",
              "startDate": "2026-11-20",
              "timeRange": "09:00 AM – 06:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 38999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-4",
              "price": 27000,
              "emiLabel": "",
              "dateRange": "Dec 11 – Dec 13",
              "modeLabel": "Online Classroom",
              "startDate": "2026-12-11",
              "timeRange": "09:00 AM – 06:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 38999,
              "batchTypeLabel": "Weekend Batch"
          }
      ],
      "bonusLabel": "No exam required",
      "examFeeBadge": "ICP-ACC awarded on completion",
      "originalPrice": 38999,
      "shareHashtags": "#ICPACC #AgileCoaching #ICAgile",
      "weekdayTrainer": "Amara Singh",
      "weekendTrainer": "Rohan Mehta",
      "nextStepDescription": "Join a 3-day ICP-ACC cohort for hands-on coaching practice, facilitation labs, and ICAgile credentialing."
  },
  "ai-empowered-leading-safe-agilist-certification-training": {
      "price": 35400,
      "batches": [
          {
              "id": "batch-1",
              "price": 35400,
              "emiLabel": "",
              "dateRange": "Sep 12 – Sep 13",
              "modeLabel": "Online Classroom",
              "startDate": "2026-09-12",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Dr. Koti Reddy Bhavanam, Ph.D.",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 65999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-2",
              "price": 35400,
              "emiLabel": "",
              "dateRange": "Sep 25 – Sep 28",
              "modeLabel": "Online Classroom",
              "startDate": "2026-09-25",
              "timeRange": "07:00 AM – 11:00 AM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekday",
              "trainerName": "Dr. Koti Reddy Bhavanam, Ph.D.",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 65999,
              "batchTypeLabel": "Weekday Batch"
          },
          {
              "id": "batch-3",
              "price": 35400,
              "emiLabel": "",
              "dateRange": "Sep 29 – Sep 30",
              "modeLabel": "Online Classroom",
              "startDate": "2026-09-29",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekday",
              "trainerName": "Dr. Koti Reddy Bhavanam, Ph.D.",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 65999,
              "batchTypeLabel": "Weekday Batch"
          },
          {
              "id": "batch-4",
              "price": 35400,
              "emiLabel": "",
              "dateRange": "Oct 10 – Oct 11",
              "modeLabel": "Online Classroom",
              "startDate": "2026-10-10",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Dr. Koti Reddy Bhavanam, Ph.D.",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 65999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-5",
              "price": 35400,
              "emiLabel": "",
              "dateRange": "Oct 14 – Oct 17",
              "modeLabel": "Online Classroom",
              "startDate": "2026-10-14",
              "timeRange": "07:00 AM – 11:00 AM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekday",
              "trainerName": "Dr. Koti Reddy Bhavanam, Ph.D.",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 65999,
              "batchTypeLabel": "Weekday Batch"
          },
          {
              "id": "batch-6",
              "price": 35400,
              "emiLabel": "",
              "dateRange": "Oct 24 – Oct 25",
              "modeLabel": "Online Classroom",
              "startDate": "2026-10-24",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Dr. Koti Reddy Bhavanam, Ph.D.",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 65999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-7",
              "price": 35400,
              "emiLabel": "",
              "dateRange": "Nov 7 – Nov 8",
              "modeLabel": "Online Classroom",
              "startDate": "2026-11-07",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Dr. Koti Reddy Bhavanam, Ph.D.",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 65999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-8",
              "price": 35400,
              "emiLabel": "",
              "dateRange": "Nov 28 – Nov 29",
              "modeLabel": "Online Classroom",
              "startDate": "2026-11-28",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Dr. Koti Reddy Bhavanam, Ph.D.",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 65999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-9",
              "price": 35400,
              "emiLabel": "",
              "dateRange": "Dec 12 – Dec 13",
              "modeLabel": "Online Classroom",
              "startDate": "2026-12-12",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Dr. Koti Reddy Bhavanam, Ph.D.",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 65999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-10",
              "price": 35400,
              "emiLabel": "",
              "dateRange": "Dec 26 – Dec 27",
              "modeLabel": "Online Classroom",
              "startDate": "2026-12-26",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Dr. Koti Reddy Bhavanam, Ph.D.",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 65999,
              "batchTypeLabel": "Weekend Batch"
          }
      ],
      "bonusLabel": "Exam fee included",
      "examFeeBadge": "Exam fee included",
      "originalPrice": 65999,
      "shareHashtags": "#SAFe #SAFeAgilist #BusinessAgility",
      "weekdayTrainer": "Rajesh Iyer",
      "weekendTrainer": "Priya Nair",
      "nextStepDescription": "Join an upcoming Leading SAFe® batch and prepare for the SAFe® Agilist exam with live coaching and mock practice."
  },
  "ai-empowered-safe-popm-certification-training": {
      "price": 35400,
      "batches": [
          {
              "id": "batch-1",
              "price": 35400,
              "emiLabel": "",
              "dateRange": "Sep 19 – Sep 20",
              "modeLabel": "Online Classroom",
              "startDate": "2026-09-19",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 65999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-2",
              "price": 35400,
              "emiLabel": "",
              "dateRange": "Oct 3 – Oct 4",
              "modeLabel": "Online Classroom",
              "startDate": "2026-10-03",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 65999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-3",
              "price": 35400,
              "emiLabel": "",
              "dateRange": "Oct 17 – Oct 18",
              "modeLabel": "Online Classroom",
              "startDate": "2026-10-17",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 65999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-4",
              "price": 35400,
              "emiLabel": "",
              "dateRange": "Nov 7 – Nov 8",
              "modeLabel": "Online Classroom",
              "startDate": "2026-11-07",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 65999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-5",
              "price": 35400,
              "emiLabel": "",
              "dateRange": "Nov 21 – Nov 22",
              "modeLabel": "Online Classroom",
              "startDate": "2026-11-21",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 65999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-6",
              "price": 35400,
              "emiLabel": "",
              "dateRange": "Dec 5 – Dec 6",
              "modeLabel": "Online Classroom",
              "startDate": "2026-12-05",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 65999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-7",
              "price": 35400,
              "emiLabel": "",
              "dateRange": "Dec 19 – Dec 20",
              "modeLabel": "Online Classroom",
              "startDate": "2026-12-19",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 65999,
              "batchTypeLabel": "Weekend Batch"
          }
      ],
      "bonusLabel": "Exam + mock tests",
      "examFeeBadge": "Exam fee included",
      "originalPrice": 65999,
      "shareHashtags": "#SAFe #POPM #ProductManagement",
      "weekdayTrainer": "Meera Kapoor",
      "weekendTrainer": "Rohan Mehta",
      "nextStepDescription": "Enroll in a POPM cohort to sharpen backlog prioritization, PI Planning, and customer-centric product delivery."
  },
  "ai-empowered-safe-practice-consultant-spc-certification-training": {
      "price": 54999,
      "batches": [
          {
              "id": "batch-1",
              "price": 54999,
              "dateRange": "September 28 - 30",
              "modeLabel": "Online Classroom",
              "startDate": "2026-09-28",
              "timeRange": "09:30 AM – 05:30 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Rohan Mehta",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 64999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-2",
              "price": 54999,
              "dateRange": "September 18 - 20",
              "modeLabel": "Online Classroom",
              "startDate": "2026-09-18",
              "timeRange": "09:30 AM – 05:30 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekday",
              "trainerName": "Amara Singh",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 64999,
              "batchTypeLabel": "Weekday Batch"
          }
      ],
      "bonusLabel": "Guaranteed to run classes",
      "examFeeBadge": "Exam fee included",
      "originalPrice": 99999,
      "shareHashtags": "#SAFe #SPC #ImplementingSAFe #PracticeConsultant",
      "weekdayTrainer": "Amara Singh",
      "weekendTrainer": "Rohan Mehta",
      "nextStepDescription": "Join live instructor-led AI-Empowered SAFe® SPC training with exam fee included and SAFe® Studio access."
  },
  "ai-empowered-safe-release-train-engineer-rte-certification-training": {
      "price": 45999,
      "batches": [
          {
              "id": "batch-1",
              "price": 45999,
              "dateRange": "Upcoming",
              "modeLabel": "Online Classroom",
              "timeRange": "09:30 AM – 05:30 PM IST",
              "timingBadge": "Weekend",
              "trainerName": "Rohan Mehta",
              "originalPrice": 64999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-2",
              "price": 45999,
              "dateRange": "Upcoming",
              "modeLabel": "Online Classroom",
              "timeRange": "09:30 AM – 05:30 PM IST",
              "timingBadge": "Weekday",
              "trainerName": "Amara Singh",
              "originalPrice": 64999,
              "batchTypeLabel": "Weekday Batch"
          }
      ],
      "bonusLabel": "Guaranteed to run classes",
      "examFeeBadge": "Exam fee included",
      "originalPrice": 85999,
      "shareHashtags": "#SAFe #RTE #ReleaseTrainEngineer #AIEmpowered",
      "weekdayTrainer": "Amara Singh",
      "weekendTrainer": "Rohan Mehta",
      "nextStepDescription": "Join live instructor-led AI-Empowered SAFe® RTE training with exam fee included and SAFe® Studio access."
  },
  "ai-empowered-safe-scrum-master-certification-training": {
      "price": 35400,
      "batches": [
          {
              "id": "batch-1",
              "price": 35400,
              "emiLabel": "",
              "dateRange": "Sep 5 – Sep 6",
              "modeLabel": "Online Classroom",
              "startDate": "2026-09-05",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 65999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-2",
              "price": 35400,
              "emiLabel": "",
              "dateRange": "Sep 15 – Sep 18",
              "modeLabel": "Online Classroom",
              "startDate": "2026-09-15",
              "timeRange": "07:00 AM – 11:00 AM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekday",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 65999,
              "batchTypeLabel": "Weekday Batch"
          },
          {
              "id": "batch-3",
              "price": 35400,
              "emiLabel": "",
              "dateRange": "Oct 17 – Oct 18",
              "modeLabel": "Online Classroom",
              "startDate": "2026-10-17",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 65999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-4",
              "price": 35400,
              "emiLabel": "",
              "dateRange": "Nov 14 – Nov 15",
              "modeLabel": "Online Classroom",
              "startDate": "2026-11-14",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 65999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-5",
              "price": 35400,
              "emiLabel": "",
              "dateRange": "Dec 12 – Dec 13",
              "modeLabel": "Online Classroom",
              "startDate": "2026-12-12",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 65999,
              "batchTypeLabel": "Weekend Batch"
          }
      ],
      "bonusLabel": "1 free exam retake",
      "examFeeBadge": "Exam fee + 1 free retake",
      "originalPrice": 65999,
      "shareHashtags": "#SAFe #ScrumMaster #SSM",
      "weekdayTrainer": "Ananya Krishnan",
      "weekendTrainer": "Vikram Desai",
      "nextStepDescription": "Pick a SAFe® Scrum Master batch that fits your calendar and start building facilitation and ART-support skills."
  },
  "certified-scrum-master-csm-certification-training": {
      "price": 20000,
      "batches": [
          {
              "id": "batch-1",
              "price": 20000,
              "emiLabel": "",
              "dateRange": "Aug 22 – Aug 23",
              "modeLabel": "Online Classroom",
              "startDate": "2026-08-22",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Scrum Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 28000,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-2",
              "price": 20000,
              "emiLabel": "",
              "dateRange": "Sep 12 – Sep 13",
              "modeLabel": "Online Classroom",
              "startDate": "2026-09-12",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Scrum Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 28000,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-3",
              "price": 20000,
              "emiLabel": "",
              "dateRange": "Sep 26 – Sep 27",
              "modeLabel": "Online Classroom",
              "startDate": "2026-09-26",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Scrum Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 28000,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-4",
              "price": 20000,
              "emiLabel": "",
              "dateRange": "Oct 17 – Oct 18",
              "modeLabel": "Online Classroom",
              "startDate": "2026-10-17",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Scrum Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 28000,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-5",
              "price": 20000,
              "emiLabel": "",
              "dateRange": "Nov 7 – Nov 8",
              "modeLabel": "Online Classroom",
              "startDate": "2026-11-07",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Scrum Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 28000,
              "batchTypeLabel": "Weekend Batch"
          }
      ],
      "bonusLabel": "Guaranteed to run classes",
      "examFeeBadge": "Exam fee included",
      "originalPrice": 28000,
      "shareHashtags": "#CSM #ScrumAlliance #Agile #ScrumMaster",
      "weekdayTrainer": "Rohan Mehta",
      "weekendTrainer": "Amara Singh",
      "nextStepDescription": "Join a 2-day live instructor-led cohort to master Scrum fundamentals, Agile leadership, and facilitation skills with exam fee included."
  },
  "certified-scrum-product-owner-cspo-certification-training": {
      "price": 20000,
      "batches": [
          {
              "id": "batch-1",
              "price": 20000,
              "emiLabel": "",
              "dateRange": "Sep 5 – Sep 6",
              "modeLabel": "Online Classroom",
              "startDate": "2026-09-05",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Scrum Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 28000,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-2",
              "price": 20000,
              "emiLabel": "",
              "dateRange": "Oct 3 – Oct 4",
              "modeLabel": "Online Classroom",
              "startDate": "2026-10-03",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Scrum Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 28000,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-3",
              "price": 20000,
              "emiLabel": "",
              "dateRange": "Nov 7 – Nov 8",
              "modeLabel": "Online Classroom",
              "startDate": "2026-11-07",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Scrum Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 28000,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-4",
              "price": 20000,
              "emiLabel": "",
              "dateRange": "Dec 5 – Dec 6",
              "modeLabel": "Online Classroom",
              "startDate": "2026-12-05",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Scrum Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 28000,
              "batchTypeLabel": "Weekend Batch"
          }
      ],
      "bonusLabel": "Guaranteed to run classes",
      "examFeeBadge": "No separate certification exam",
      "originalPrice": 28000,
      "shareHashtags": "#CSPO #ScrumAlliance #ProductOwner #Agile",
      "weekdayTrainer": "Rohan Mehta",
      "weekendTrainer": "Amara Singh",
      "nextStepDescription": "Join a 2-day live instructor-led cohort to master product ownership, backlog management, and stakeholder collaboration."
  },
  "disciplined-agile-foundations-daf-certification-training": {
      "price": 47999,
      "batches": [
          {
              "id": "batch-1",
              "price": 47999,
              "emiLabel": "",
              "dateRange": "Sep 29",
              "modeLabel": "Online Classroom",
              "startDate": "2026-09-29",
              "timeRange": "09:00 AM – 06:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekday",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 64999,
              "batchTypeLabel": "Weekday Batch"
          },
          {
              "id": "batch-2",
              "price": 47999,
              "emiLabel": "",
              "dateRange": "Oct 17",
              "modeLabel": "Online Classroom",
              "startDate": "2026-10-17",
              "timeRange": "09:00 AM – 06:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 64999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-3",
              "price": 47999,
              "emiLabel": "",
              "dateRange": "Nov 21",
              "modeLabel": "Online Classroom",
              "startDate": "2026-11-21",
              "timeRange": "09:00 AM – 06:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 64999,
              "batchTypeLabel": "Weekend Batch"
          }
      ],
      "bonusLabel": "Practice assessments",
      "examFeeBadge": "PMI DAF® credential pathway included",
      "originalPrice": 64999,
      "shareHashtags": "#DisciplinedAgile #DAF #AgileFoundations",
      "weekdayTrainer": "Daniel Osei",
      "weekendTrainer": "Elena Fischer",
      "nextStepDescription": "Start with DAF® to build a strong Disciplined Agile foundation before advancing into leadership pathways."
  },
  "disciplined-agile-leadership-dal-certification-training": {
      "price": 51999,
      "batches": [
          {
              "id": "batch-1",
              "price": 51999,
              "emiLabel": "",
              "dateRange": "Sep 29 – Sep 30",
              "modeLabel": "Online Classroom",
              "startDate": "2026-09-29",
              "timeRange": "09:00 AM – 06:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekday",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 87000,
              "batchTypeLabel": "Weekday Batch"
          },
          {
              "id": "batch-2",
              "price": 51999,
              "emiLabel": "",
              "dateRange": "Oct 24 – Oct 25",
              "modeLabel": "Online Classroom",
              "startDate": "2026-10-24",
              "timeRange": "09:00 AM – 06:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 87000,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-3",
              "price": 51999,
              "emiLabel": "",
              "dateRange": "Nov 21 – Nov 22",
              "modeLabel": "Online Classroom",
              "startDate": "2026-11-21",
              "timeRange": "09:00 AM – 06:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 87000,
              "batchTypeLabel": "Weekend Batch"
          }
      ],
      "bonusLabel": "Leadership labs",
      "examFeeBadge": "PMI DAL® credential pathway included",
      "originalPrice": 87000,
      "shareHashtags": "#DisciplinedAgile #DAL #AgileLeadership",
      "weekdayTrainer": "Michael Carter",
      "weekendTrainer": "Amara Singh",
      "nextStepDescription": "Join a DAL® leadership workshop to practice enterprise agility decisions with real transformation scenarios."
  },
  "kanban-system-design-ksd-certification-training": {
      "price": 31999,
      "batches": [
          {
              "id": "batch-1",
              "price": 31999,
              "emiLabel": "",
              "dateRange": "Sep 19 – Sep 20",
              "modeLabel": "Online Classroom",
              "startDate": "2026-09-19",
              "timeRange": "09:00 AM – 06:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 53999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-2",
              "price": 31999,
              "emiLabel": "",
              "dateRange": "Oct 10 – Oct 11",
              "modeLabel": "Online Classroom",
              "startDate": "2026-10-10",
              "timeRange": "09:00 AM – 06:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 53999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-3",
              "price": 31999,
              "emiLabel": "",
              "dateRange": "Nov 28 – Nov 29",
              "modeLabel": "Online Classroom",
              "startDate": "2026-11-28",
              "timeRange": "09:00 AM – 06:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 53999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-4",
              "price": 31999,
              "emiLabel": "",
              "dateRange": "Dec 19 – Dec 20",
              "modeLabel": "Online Classroom",
              "startDate": "2026-12-19",
              "timeRange": "09:00 AM – 06:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 53999,
              "batchTypeLabel": "Weekend Batch"
          }
      ],
      "bonusLabel": "Cert fee included",
      "examFeeBadge": "KSD certification fee included",
      "originalPrice": 53999,
      "shareHashtags": "#Kanban #KSD #LeanFlow",
      "weekdayTrainer": "James Okafor",
      "weekendTrainer": "Cristina Shuval",
      "nextStepDescription": "Reserve a Kanban System Design seat to practice board design, WIP limits, and flow metrics with an AKT."
  },
  "kanban-system-improvement-ksi-certification-training": {
      "price": 31999,
      "batches": [
          {
              "id": "batch-1",
              "price": 31999,
              "emiLabel": "",
              "dateRange": "Sep 19 – Sep 20",
              "modeLabel": "Online Classroom",
              "startDate": "2026-09-19",
              "timeRange": "09:00 AM – 06:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 53999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-2",
              "price": 31999,
              "emiLabel": "",
              "dateRange": "Nov 28 – Nov 29",
              "modeLabel": "Online Classroom",
              "startDate": "2026-11-28",
              "timeRange": "09:00 AM – 06:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 53999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-3",
              "price": 31999,
              "emiLabel": "",
              "dateRange": "Dec 26 – Dec 27",
              "modeLabel": "Online Classroom",
              "startDate": "2026-12-26",
              "timeRange": "09:00 AM – 06:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 53999,
              "batchTypeLabel": "Weekend Batch"
          }
      ],
      "bonusLabel": "Live mentoring",
      "examFeeBadge": "Certification pathway included",
      "originalPrice": 53999,
      "shareHashtags": "#Certification #Learning",
      "weekdayTrainer": "Empiric Faculty",
      "weekendTrainer": "Empiric Faculty",
      "nextStepDescription": "Explore upcoming live batches or speak with a course advisor to find the right schedule for your goals."
  },
  "pmp-certification-training": {
      "price": 13999,
      "batches": [
          {
              "id": "batch-1",
              "price": 13999,
              "emiLabel": "",
              "dateRange": "Sep 5 – Sep 27",
              "modeLabel": "Online Classroom",
              "startDate": "2026-09-05",
              "timeRange": "07:00 AM – 11:30 AM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 23000,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-2",
              "price": 13999,
              "emiLabel": "",
              "dateRange": "Oct 10 – Nov 1",
              "modeLabel": "Online Classroom",
              "startDate": "2026-10-10",
              "timeRange": "07:00 AM – 11:30 AM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 23000,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-3",
              "price": 13999,
              "emiLabel": "",
              "dateRange": "Nov 14 – Dec 6",
              "modeLabel": "Online Classroom",
              "startDate": "2026-11-14",
              "timeRange": "07:00 AM – 11:30 AM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 23000,
              "batchTypeLabel": "Weekend Batch"
          }
      ],
      "bonusLabel": "35 Contact Hours",
      "examFeeBadge": "35 PMI Contact Hours included",
      "originalPrice": 23000,
      "shareHashtags": "#PMP #ProjectManagement #PMI",
      "weekdayTrainer": "Surya R Gandi",
      "weekendTrainer": "Neha Malhotra",
      "nextStepDescription": "Choose a 35-hour PMP® cohort with mock exams and application guidance tailored to your experience profile."
  },
  "professional-scrum-master-ii-psm-ii-certification-training": {
      "price": 44000,
      "batches": [
          {
              "id": "batch-1",
              "price": 44000,
              "emiLabel": "",
              "dateRange": "Oct 17 – Oct 18",
              "modeLabel": "Online Classroom",
              "startDate": "2026-10-17",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "PST",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 55000,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-2",
              "price": 44000,
              "emiLabel": "",
              "dateRange": "Nov 7 – Nov 8",
              "modeLabel": "Online Classroom",
              "startDate": "2026-11-07",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "PST",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 55000,
              "batchTypeLabel": "Weekend Batch"
          }
      ],
      "bonusLabel": "Guaranteed to run classes",
      "examFeeBadge": "Exam fee included",
      "originalPrice": 55000,
      "shareHashtags": "#PSM2 #ScrumOrg #ScrumMaster #Agile",
      "weekdayTrainer": "Rohan Mehta",
      "weekendTrainer": "Amara Singh",
      "nextStepDescription": "Join a 2-day live instructor-led cohort covering advanced coaching, facilitation, and organizational agility with exam fee included."
  },
  "professional-scrum-master-i-psm-i-certification-training": {
      "price": 20000,
      "batches": [
          {
              "id": "batch-1",
              "price": 20000,
              "emiLabel": "",
              "dateRange": "Sep 19 – Sep 20",
              "modeLabel": "Online Classroom",
              "startDate": "2026-09-19",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "PST",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 28000,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-2",
              "price": 20000,
              "emiLabel": "",
              "dateRange": "Oct 24 – Oct 25",
              "modeLabel": "Online Classroom",
              "startDate": "2026-10-24",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "PST",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 28000,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-3",
              "price": 20000,
              "emiLabel": "",
              "dateRange": "Nov 14 – Nov 15",
              "modeLabel": "Online Classroom",
              "startDate": "2026-11-14",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "PST",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 28000,
              "batchTypeLabel": "Weekend Batch"
          }
      ],
      "bonusLabel": "Guaranteed to run classes",
      "examFeeBadge": "Exam fee included",
      "originalPrice": 28000,
      "shareHashtags": "#PSM1 #ScrumOrg #ScrumMaster #Agile",
      "weekdayTrainer": "Rohan Mehta",
      "weekendTrainer": "Amara Singh",
      "nextStepDescription": "Join a 2-day live instructor-led cohort covering Scrum theory, events, artifacts, and Agile leadership with exam fee included."
  },
  "professional-scrum-product-owner-i-pspo-i-certification-training": {
      "price": 20000,
      "batches": [
          {
              "id": "batch-1",
              "price": 20000,
              "emiLabel": "",
              "dateRange": "Sep 26 – Sep 27",
              "modeLabel": "Online Classroom",
              "startDate": "2026-09-26",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "PST",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 28000,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-2",
              "price": 20000,
              "emiLabel": "",
              "dateRange": "Oct 24 – Oct 25",
              "modeLabel": "Online Classroom",
              "startDate": "2026-10-24",
              "timeRange": "09:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "PST",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 28000,
              "batchTypeLabel": "Weekend Batch"
          }
      ],
      "bonusLabel": "Guaranteed to run classes",
      "examFeeBadge": "Exam fee included",
      "originalPrice": 28000,
      "shareHashtags": "#PSPO #ScrumOrg #ProductOwner #Agile",
      "weekdayTrainer": "Rohan Mehta",
      "weekendTrainer": "Amara Singh",
      "nextStepDescription": "Join a 2-day live instructor-led cohort covering product vision, backlog management, and value-driven delivery with exam fee included."
  },
  "safe-lean-portfolio-management-lpm-certification-training": {
      "price": 85000,
      "batches": [
          {
              "id": "batch-1",
              "price": 85000,
              "emiLabel": "",
              "dateRange": "Oct 3 – Oct 4",
              "modeLabel": "Online Classroom",
              "startDate": "2026-10-03",
              "timeRange": "10:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 120000,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-2",
              "price": 85000,
              "emiLabel": "",
              "dateRange": "Nov 7 – Nov 8",
              "modeLabel": "Online Classroom",
              "startDate": "2026-11-07",
              "timeRange": "11:00 AM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 120000,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-3",
              "price": 85000,
              "emiLabel": "",
              "dateRange": "Dec 26 – Dec 27",
              "modeLabel": "Online Classroom",
              "startDate": "2026-12-26",
              "timeRange": "12:00 PM – 05:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 120000,
              "batchTypeLabel": "Weekend Batch"
          }
      ],
      "bonusLabel": "Guaranteed to run classes",
      "examFeeBadge": "Exam fee included",
      "originalPrice": 120000,
      "shareHashtags": "#SAFe #LPM #LeanPortfolioManagement #ScaledAgile",
      "weekdayTrainer": "Amara Singh",
      "weekendTrainer": "Rohan Mehta",
      "nextStepDescription": "Join live instructor-led SAFe® LPM training with exam fee included and SAFe® Studio access."
  },
  "scrum-better-with-kanban-sbk-certification-training": {
      "price": 19999,
      "batches": [
          {
              "id": "batch-1",
              "price": 19999,
              "emiLabel": "",
              "dateRange": "Sep 19",
              "modeLabel": "Online Classroom",
              "startDate": "2026-09-19",
              "timeRange": "09:00 AM – 06:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 27999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-2",
              "price": 19999,
              "emiLabel": "",
              "dateRange": "Oct 3",
              "modeLabel": "Online Classroom",
              "startDate": "2026-10-03",
              "timeRange": "09:00 AM – 06:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 27999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-3",
              "price": 19999,
              "emiLabel": "",
              "dateRange": "Oct 31",
              "modeLabel": "Online Classroom",
              "startDate": "2026-10-31",
              "timeRange": "09:00 AM – 06:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 27999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-4",
              "price": 19999,
              "emiLabel": "",
              "dateRange": "Nov 14",
              "modeLabel": "Online Classroom",
              "startDate": "2026-11-14",
              "timeRange": "09:00 AM – 06:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 27999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-5",
              "price": 19999,
              "emiLabel": "",
              "dateRange": "Dec 5",
              "modeLabel": "Online Classroom",
              "startDate": "2026-12-05",
              "timeRange": "09:00 AM – 06:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 27999,
              "batchTypeLabel": "Weekend Batch"
          }
      ],
      "bonusLabel": "Credential included",
      "examFeeBadge": "SBK credential fee included",
      "originalPrice": 27999,
      "shareHashtags": "#Scrum #Kanban #SBK",
      "weekdayTrainer": "Priya Nair",
      "weekendTrainer": "Vikram Desai",
      "nextStepDescription": "Book the one-day SBK workshop to improve Scrum team flow with WIP limits, metrics, and Kanban practices."
  },
  "team-kanban-practitioner-tkp-certification-training": {
      "price": 20999,
      "batches": [
          {
              "id": "batch-1",
              "price": 20999,
              "emiLabel": "",
              "dateRange": "Oct 3",
              "modeLabel": "Online Classroom",
              "startDate": "2026-10-03",
              "timeRange": "09:00 AM – 06:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 33999,
              "batchTypeLabel": "Weekend Batch"
          },
          {
              "id": "batch-2",
              "price": 20999,
              "emiLabel": "",
              "dateRange": "Dec 6",
              "modeLabel": "Online Classroom",
              "startDate": "2026-12-06",
              "timeRange": "09:00 AM – 06:00 PM IST",
              "enrollLabel": "Enroll Now",
              "timingBadge": "Weekend",
              "trainerName": "Certified Trainer",
              "downloadLabel": "Download Curriculum",
              "originalPrice": 33999,
              "batchTypeLabel": "Weekend Batch"
          }
      ],
      "bonusLabel": "Guaranteed to run classes",
      "examFeeBadge": "No exam required",
      "originalPrice": 33999,
      "shareHashtags": "#TKP #KanbanUniversity #Kanban #Agile",
      "weekdayTrainer": "Rohan Mehta",
      "weekendTrainer": "Amara Singh",
      "nextStepDescription": "Join a 1-day live instructor-led workshop to visualize workflows, manage WIP, and improve team flow with Kanban."
  },
};

export const FALLBACK_OFFER: CourseOffer = {
  price: 20000,
  originalPrice: 28000,
  examFeeBadge: "Exam fee included",
  bonusLabel: "Mock tests included",
  weekdayTrainer: "Certified Trainer",
  weekendTrainer: "Certified Trainer",
  shareHashtags: "#Agile #Scrum #Certification",
  nextStepDescription:
    "Join an upcoming batch and prepare for your certification with live coaching and mock practice.",
  batches: [
    {
      id: "batch-1",
      timingBadge: "Weekend",
      dateRange: "Upcoming",
      timeRange: "09:00 AM – 05:00 PM IST",
      modeLabel: "Online Classroom",
      batchTypeLabel: "Weekend Batch",
      trainerName: "Certified Trainer",
      price: 20000,
      originalPrice: 28000,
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
    const parts = batch.startDate.split("-").map(Number);
    if (parts.length === 3 && parts.every((p) => Number.isFinite(p))) {
      return new Date(parts[0], parts[1] - 1, parts[2], 0, 0, 0, 0).getTime();
    }
    const t = new Date(`${batch.startDate}T00:00:00`).getTime();
    if (!Number.isNaN(t)) return t;
  }
  const range = batch.dateRange ?? "";
  const match = range.match(
    /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2})/i,
  );
  if (!match) {
    const inferred = inferStartDateFromRange(range);
    if (inferred) {
      const parts = inferred.split("-").map(Number);
      if (parts.length === 3 && parts.every((p) => Number.isFinite(p))) {
        return new Date(parts[0], parts[1] - 1, parts[2], 0, 0, 0, 0).getTime();
      }
    }
    return Number.POSITIVE_INFINITY;
  }
  const monthIdx = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].findIndex(
    (m) => m.toLowerCase() === match[1].toLowerCase(),
  );
  const year = new Date().getFullYear();
  const t = new Date(year, monthIdx, Number(match[2]), 0, 0, 0, 0).getTime();
  return Number.isNaN(t) ? Number.POSITIVE_INFINITY : t;
}

/** Nearest future non-expired batch; if all past, nearest overall. */
export function pickSidebarBatch(batches: CourseBatchOffer[]): CourseBatchOffer | null {
  if (!batches.length) return null;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const todayMs = startOfToday.getTime();

  const sorted = [...batches].sort((a, b) => batchStartMs(a) - batchStartMs(b));
  // Prefer active/non-expired batches
  const future = sorted.find((b) => !isBatchExpired(b) && batchStartMs(b) >= todayMs);
  if (future) return future;
  const unexpired = sorted.find((b) => !isBatchExpired(b));
  return unexpired ?? sorted[sorted.length - 1] ?? null;
}

export function buildCourseBatchesSection(
  slug: string,
  offerOverride?: CourseOffer,
  section?: { badge?: string; title?: string },
) {
  const offer = offerOverride ?? getCourseOffer(slug);
  // Filter out expired batches on the public frontend
  const activeBatches = (offer.batches || []).filter((b) => !isBatchExpired(b));
  const sidebar = pickSidebarBatch(activeBatches.length > 0 ? activeBatches : offer.batches);
  const sidebarId = sidebar?.id;

  const mapped = activeBatches
    .slice()
    .sort((a, b) => batchStartMs(a) - batchStartMs(b))
    .map((batch, idx) => {
      const earlyPrice = Number.isFinite(batch.price) ? batch.price : (offer.price ?? 0);
      const originalPrice = Number.isFinite(batch.originalPrice)
        ? batch.originalPrice
        : (offer.originalPrice ?? 0);
      const isDiscounted = earlyPrice < originalPrice;
      const earlyBirdEndDate =
        batch.earlyBirdEndDate !== undefined
          ? batch.earlyBirdEndDate
          : (isDiscounted ? computeEarlyBirdEndDate(batch.startDate) : null);
      const earlyBirdMaxUsers =
        batch.earlyBirdMaxUsers !== undefined
          ? batch.earlyBirdMaxUsers
          : (isDiscounted ? getDeterministicMaxUsers(slug, idx) : null);
      const earlyActive = isEarlyBirdActive(
        earlyPrice,
        originalPrice,
        earlyBirdEndDate,
        earlyBirdMaxUsers,
      );
      // When early bird is inactive, show only the original price
      const activePrice = earlyActive ? earlyPrice : originalPrice;
      const resolvedEndDate =
        batch.endDate || inferEndDateFromRange(batch.startDate, batch.dateRange);
      const computedDateRange = formatBatchDateRange(
        batch.startDate,
        resolvedEndDate,
        batch.dateRange,
      );

      return {
        ...batch,
        startDate: batch.startDate || "",
        endDate: resolvedEndDate || "",
        dateRange: computedDateRange,
        discountBadge: "",
        batchGuaranteed: Boolean(batch.batchGuaranteed),
        price: activePrice,
        originalPrice,
        earlyBirdActive: earlyActive,
        earlyBirdMaxUsers: earlyActive ? (earlyBirdMaxUsers ?? null) : null,
        earlyBirdEndDate,
        emiLabel: batch.emiLabel?.trim() || emiLabel(activePrice),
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
  const activeBatches = (offer.batches || []).filter((b) => !isBatchExpired(b));
  const sidebar = pickSidebarBatch(activeBatches.length > 0 ? activeBatches : offer.batches);
  const first = activeBatches[0] || offer.batches[0];
  const source = sidebar ?? first;
  const earlyPrice =
    (typeof source?.price === "number" && Number.isFinite(source.price) ? source.price : undefined) ??
    (offer.price ?? 0);
  const originalPrice =
    (typeof source?.originalPrice === "number" && Number.isFinite(source.originalPrice)
      ? source.originalPrice
      : undefined) ?? (offer.originalPrice ?? 0);
  const isDiscounted = earlyPrice < originalPrice;
  const earlyBirdEndDate =
    source?.earlyBirdEndDate !== undefined
      ? source.earlyBirdEndDate
      : (isDiscounted ? computeEarlyBirdEndDate(source?.startDate) : null);
  const earlyBirdMaxUsers =
    source?.earlyBirdMaxUsers !== undefined
      ? source.earlyBirdMaxUsers
      : (isDiscounted ? getDeterministicMaxUsers(slug, 0) : null);
  const earlyActive = isEarlyBirdActive(
    earlyPrice,
    originalPrice,
    earlyBirdEndDate,
    earlyBirdMaxUsers,
  );
  const activePrice = earlyActive ? earlyPrice : originalPrice;
  const resolvedEndDate =
    source?.endDate || inferEndDateFromRange(source?.startDate, source?.dateRange);
  const computedDateRange = formatBatchDateRange(
    source?.startDate,
    resolvedEndDate,
    source?.dateRange,
  );

  return {
    id: source?.id || "",
    title: offer.upcomingBatch?.title || "Next Class",
    timingBadge: source?.timingBadge || offer.upcomingBatch?.timingBadge || "Weekend",
    discountBadge: "",
    batchGuaranteed: Boolean(source?.batchGuaranteed),
    dateRange: computedDateRange,
    timeRange: source?.timeRange
      ? toSummaryTimeRange(source.timeRange)
      : offer.upcomingBatch?.timeRange || "09:00 AM – 05:00 PM IST",
    modeLabel: source?.modeLabel || offer.upcomingBatch?.modeLabel || "Online Classroom",
    batchTypeLabel:
      source?.batchTypeLabel || offer.upcomingBatch?.batchTypeLabel || "Weekend Batch",
    instructorName:
      source?.trainerName ||
      offer.upcomingBatch?.instructorName ||
      offer.weekendTrainer ||
      "Certified Trainer",
    price: activePrice,
    originalPrice,
    earlyBirdActive: earlyActive,
    earlyBirdMaxUsers: earlyActive ? (earlyBirdMaxUsers ?? null) : null,
    earlyBirdEndDate,
    emiLabel: source?.emiLabel?.trim() || emiLabel(activePrice),
    enrollLabel: source?.enrollLabel?.trim() || offer.upcomingBatch?.enrollLabel || "Enroll Now",
    enrollHref: "/checkout",
    viewDatesLabel: "View all Schedules",
    viewDatesHref: "#batches",
    startDate: source?.startDate || "",
    endDate: resolvedEndDate || "",
  };
}
