/**
 * Listing card meta (home + category + explore cards).
 * Stored on `contentJson.listingCard` so admins can edit icons/labels
 * from Course → Identity without a schema migration.
 */
export type ListingCardMetaItem = {
  icon: string;
  label: string;
};

export type CourseListingCard = {
  assured: ListingCardMetaItem;
  date: ListingCardMetaItem;
  bonus: ListingCardMetaItem;
  duration: ListingCardMetaItem;
  starIcon: string;
};

export const DEFAULT_COURSE_LISTING_CARD: CourseListingCard = {
  assured: { icon: "lucide:thumbs-up", label: "100% assured results" },
  date: { icon: "lucide:calendar", label: "" },
  bonus: { icon: "lucide:badge-check", label: "Bonus: Course resources included" },
  duration: { icon: "lucide:clock", label: "" },
  starIcon: "lucide:star",
};

function asItem(
  value: unknown,
  fallback: ListingCardMetaItem,
): ListingCardMetaItem {
  if (!value || typeof value !== "object") return { ...fallback };
  const v = value as Record<string, unknown>;
  return {
    icon: typeof v.icon === "string" && v.icon.trim() ? v.icon.trim() : fallback.icon,
    label: typeof v.label === "string" ? v.label : fallback.label,
  };
}

export function parseCourseListingCard(raw: unknown): CourseListingCard {
  if (!raw || typeof raw !== "object") {
    return {
      assured: { ...DEFAULT_COURSE_LISTING_CARD.assured },
      date: { ...DEFAULT_COURSE_LISTING_CARD.date },
      bonus: { ...DEFAULT_COURSE_LISTING_CARD.bonus },
      duration: { ...DEFAULT_COURSE_LISTING_CARD.duration },
      starIcon: DEFAULT_COURSE_LISTING_CARD.starIcon,
    };
  }
  const v = raw as Record<string, unknown>;
  return {
    assured: asItem(v.assured, DEFAULT_COURSE_LISTING_CARD.assured),
    date: asItem(v.date, DEFAULT_COURSE_LISTING_CARD.date),
    bonus: asItem(v.bonus, DEFAULT_COURSE_LISTING_CARD.bonus),
    duration: asItem(v.duration, DEFAULT_COURSE_LISTING_CARD.duration),
    starIcon:
      typeof v.starIcon === "string" && v.starIcon.trim()
        ? v.starIcon.trim()
        : DEFAULT_COURSE_LISTING_CARD.starIcon,
  };
}
