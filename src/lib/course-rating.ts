/** Allowed listing-card ratings: whole and half stars from 1 to 5. */
export const COURSE_RATING_OPTIONS = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5] as const;

export type CourseRatingValue = (typeof COURSE_RATING_OPTIONS)[number];

export function snapCourseRating(
  value: number | string | null | undefined,
  fallback = 5,
): CourseRatingValue {
  const parsed = typeof value === "string" ? Number(value) : value;
  const n = typeof parsed === "number" && Number.isFinite(parsed) ? parsed : fallback;
  const clamped = Math.min(5, Math.max(1, n));
  const snapped = Math.round(clamped * 2) / 2;
  return snapped as CourseRatingValue;
}
