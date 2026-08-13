import CmsIcon from "@/components/ui/CmsIcon";
import { DEFAULT_COURSE_LISTING_CARD } from "@/data/courseListingCard";
import { snapCourseRating } from "@/lib/course-rating";

type CourseStarRatingProps = {
  rating: number;
  icon?: string;
  className?: string;
  starClassName?: string;
};

/**
 * 5-star row with half-star support (1, 1.5, … 4.5, 5).
 * Uses the listing-card star icon when provided.
 */
export default function CourseStarRating({
  rating,
  icon,
  className = "",
  starClassName = "size-6",
}: CourseStarRatingProps) {
  const value = snapCourseRating(rating);
  const starIcon = icon || DEFAULT_COURSE_LISTING_CARD.starIcon;

  return (
    <div
      className={`flex items-center gap-0.5 ${className}`}
      aria-label={`${value} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, index) => {
        const full = value >= index + 1;
        const half = !full && value >= index + 0.5;
        return (
          <span key={index} className={`relative inline-flex ${starClassName}`}>
            <CmsIcon
              icon={starIcon}
              className={`${starClassName} text-amber-500 opacity-20`}
              imageSize={24}
            />
            {full ? (
              <CmsIcon
                icon={starIcon}
                className={`absolute inset-0 ${starClassName} text-amber-500`}
                imageSize={24}
              />
            ) : null}
            {half ? (
              <span className="absolute inset-y-0 left-0 w-1/2 overflow-hidden" aria-hidden>
                <CmsIcon
                  icon={starIcon}
                  className={`${starClassName} text-amber-500`}
                  imageSize={24}
                />
              </span>
            ) : null}
          </span>
        );
      })}
    </div>
  );
}
