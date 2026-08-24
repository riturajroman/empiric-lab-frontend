import { parseCourseCmsPayload } from "./courseCmsPayload";
import { getCourseIdentity } from "./courseIdentity";

/**
 * Clean course duration text:
 * - Strips marketing & delivery mode notes: "(Live Instructor-Led)", "(Live Online)", "Instructor-Led", "Online Training", etc.
 * - Strips track prefixes: "Student Training: ", "Working Professionals: ", etc.
 * - Strips secondary notes: "or 8 Weekends...", " (format varies...)", etc.
 * - Formats & normalizes: "2 days / 16 hours" -> "2 Days / 16 Hours", "35 Hours Training" -> "35 Hours".
 */
export function cleanDurationText(raw?: string | null): string | null {
  if (!raw || typeof raw !== "string") return null;
  let text = raw.trim();
  if (!text) return null;

  // Remove track prefix e.g. "Student Training: 40 Hours..." -> "40 Hours..."
  text = text.replace(
    /^(?:Student Training|Working Professionals?|Corporate Training|Bootcamp|Fast-Track|Live Training)\s*:\s*/i,
    "",
  );

  // Remove parenthetical details regarding instructor, mode, schedule, etc.
  text = text.replace(
    /\s*\([^)]*(?:instructor|online|virtual|live|self-paced|interactive|format|mode|weekend|schedule)[^)]*\)/gi,
    "",
  );

  // Remove remaining parenthetical breakdown if main hours are already present (e.g. "40 Hours (10 Days x 4 Hours)")
  text = text.replace(/\s*\(\d+\s*Days\s*x\s*\d+\s*Hours\)/gi, "");

  // Remove delivery keywords outside parentheses
  text = text.replace(
    /\b(?:Live\s+)?Instructor[- ]Led(?:\s+Training)?\b/gi,
    "",
  );
  text = text.replace(/\b(?:Live\s+)?Online(?:\s+Training)?\b/gi, "");
  text = text.replace(/\bTraining\b/gi, "").trim();

  // If there's an 'or ...' clause with complex alternatives, take the primary duration
  if (/\bor\b/i.test(text)) {
    const parts = text.split(/\bor\b/i);
    if (
      parts[0] &&
      /\b\d+\s*(?:days?|hours?|hrs?|mins?|minutes?|weeks?)\b/i.test(parts[0])
    ) {
      text = parts[0].trim();
    }
  }

  // Clean trailing / leading punctuation
  text = text
    .replace(/[\s\-\/\:\,]+$/, "")
    .replace(/^[\s\-\/\:\,]+/, "")
    .trim();

  // Capitalize neatly: "2 days / 16 hours" -> "2 Days / 16 Hours"
  text = text
    .split("/")
    .map((seg) =>
      seg
        .trim()
        .replace(/\b(\d+)\s*days?\b/gi, "$1 Days")
        .replace(/\b1\s*Days\b/g, "1 Day")
        .replace(/\b(\d+)\s*(?:hours?|hrs?)\b/gi, "$1 Hours")
        .replace(/\b1\s*Hours\b/g, "1 Hour")
        .replace(/\b(\d+)\s*(?:minutes?|mins?)\b/gi, "$1 Minutes")
        .replace(/\b1\s*Minutes\b/g, "1 Minute")
        .replace(/\b(\d+)\s*weeks?\b/gi, "$1 Weeks")
        .replace(/\b1\s*Weeks\b/g, "1 Week"),
    )
    .join(" / ");

  return text || null;
}

/**
 * Dynamically find the duration row across the entire glanceRows array.
 * We do not assume which row index or id was used for duration.
 */
export function findGlanceDuration(input?: unknown): string | null {
  if (!input) return null;
  let rows: Array<{ id?: string; label?: string; value?: string }> | undefined;

  if (Array.isArray(input)) {
    rows = input as Array<{ id?: string; label?: string; value?: string }>;
  } else if (typeof input === "object" && input !== null) {
    const obj = input as Record<string, unknown>;
    if (Array.isArray(obj.glanceRows)) {
      rows = obj.glanceRows as Array<{
        id?: string;
        label?: string;
        value?: string;
      }>;
    } else if (
      obj.page &&
      typeof obj.page === "object" &&
      Array.isArray((obj.page as Record<string, unknown>).glanceRows)
    ) {
      rows = (obj.page as Record<string, unknown>).glanceRows as Array<{
        id?: string;
        label?: string;
        value?: string;
      }>;
    } else {
      const cms = parseCourseCmsPayload(input, "");
      rows = cms.page.glanceRows;
    }
  }

  if (!Array.isArray(rows) || rows.length === 0) return null;

  // 1. Exact or partial ID match (strictly exclude exam/test/format IDs)
  const rowById = rows.find((r) => {
    const id = (r.id || "").toLowerCase().trim();
    if (/exam|test|quiz|format|passing|score|prereq/i.test(id)) return false;
    return (
      id === "duration" ||
      id === "course-duration" ||
      id === "training-duration" ||
      id.includes("training_duration") ||
      id.includes("course_duration")
    );
  });
  if (rowById?.value?.trim()) {
    const label = (rowById.label || "").toLowerCase().trim();
    if (!/exam|test|quiz|format|passing|score|question/i.test(label)) {
      const cleaned = cleanDurationText(rowById.value);
      if (cleaned) return cleaned;
    }
  }

  // 2. Label match for duration/training time (strictly exclude exam format / test time)
  const rowByLabel = rows.find((r) => {
    const label = (r.label || "").toLowerCase().trim();
    if (/exam|test|quiz|format|passing|score|question|prereq/i.test(label)) return false;
    return /\bduration\b|training duration|course duration|training time|course length|course time/i.test(
      label,
    );
  });
  if (rowByLabel?.value?.trim()) {
    const cleaned = cleanDurationText(rowByLabel.value);
    if (cleaned) return cleaned;
  }

  return null;
}

/**
 * Resolves the display duration for a course with cascading fallbacks:
 * 1. Dynamic glance rows (searches for actual duration row in Highlights -> At a Glance)
 * 2. Course database row trainingDuration (set in Admin Identity tab -> "Training duration (fallback)")
 * 3. Course identity catalog fallback
 * 4. Listing card duration label (if valid and not exam time)
 * 5. Default "2 Days"
 */
export function resolveCourseDuration(params: {
  contentJson?: unknown;
  glanceRows?: unknown;
  listingCardDuration?: string | null;
  dbDuration?: string | null;
  slug?: string;
}): string {
  // 1. Check if an actual course duration row exists in Highlights -> At a Glance
  const fromGlance =
    findGlanceDuration(params.glanceRows) ||
    findGlanceDuration(params.contentJson);
  if (fromGlance) return fromGlance;

  // 2. Database trainingDuration column (set by admin in the Identity tab)
  const fromDb = cleanDurationText(params.dbDuration);
  if (fromDb) return fromDb;

  // 3. Static course identity catalog fallback
  if (params.slug) {
    const identity = getCourseIdentity(params.slug);
    const fromId = cleanDurationText(identity?.trainingDuration);
    if (fromId) return fromId;
  }

  // 4. Listing card duration (only if valid and not an exam duration string)
  if (params.listingCardDuration) {
    const raw = params.listingCardDuration.trim();
    if (!/exam/i.test(raw)) {
      const fromListing = cleanDurationText(params.listingCardDuration);
      if (fromListing && !/minute/i.test(fromListing)) return fromListing;
    }
  }

  return "2 Days";
}
