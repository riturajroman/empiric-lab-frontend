import Image from "next/image";
import Link from "next/link";
import type { Course } from "@/types/home";
import CmsIcon from "@/components/ui/CmsIcon";
import { DEFAULT_COURSE_LISTING_CARD } from "@/data/courseListingCard";

export default function CourseCard({ course }: { course: Course }) {
  const meta = course.listingCard;
  const assuredIcon = meta?.assuredIcon || DEFAULT_COURSE_LISTING_CARD.assured.icon;
  const assuredLabel = meta?.assuredLabel || DEFAULT_COURSE_LISTING_CARD.assured.label;
  const dateIcon = meta?.dateIcon || DEFAULT_COURSE_LISTING_CARD.date.icon;
  const bonusIcon = meta?.bonusIcon || DEFAULT_COURSE_LISTING_CARD.bonus.icon;
  const durationIcon = meta?.durationIcon || DEFAULT_COURSE_LISTING_CARD.duration.icon;
  const starIcon = meta?.starIcon || DEFAULT_COURSE_LISTING_CARD.starIcon;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0px_1px_3px_1px_rgba(0,0,0,0.15),0px_1px_2px_rgba(0,0,0,0.3)]">
      <div className="relative aspect-366/240 w-full shrink-0">
        <Image src={course.image} alt={course.title} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" />
      </div>

      <div className="flex flex-1 flex-col gap-4 p-6">
        <h3 className="font-heading text-xl font-bold text-black">{course.title}</h3>

        <div className="grid grid-cols-1 gap-2 text-sm text-black md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <span className="flex items-center gap-1.5 font-medium">
              <CmsIcon icon={assuredIcon} className="size-4 shrink-0 text-primary-700" imageSize={16} />
              {assuredLabel}
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <CmsIcon icon={bonusIcon} className="size-4 shrink-0 text-primary-700" imageSize={16} />
              {course.bonusLabel}
            </span>
          </div>
          <div className="flex flex-col gap-2">
          <span className="flex items-center gap-1.5 font-medium">
              <CmsIcon icon={dateIcon} className="size-4 shrink-0 text-primary-700" imageSize={16} />
              {course.date}
            </span>
            
            <span className="flex items-center gap-1.5 font-medium">
              <CmsIcon icon={durationIcon} className="size-4 shrink-0 text-primary-700" imageSize={16} />
              {course.trainingDuration}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }).map((_, index) => (
            <CmsIcon
              key={index}
              icon={starIcon}
              className={`size-6 text-amber-500 ${index < course.rating ? "opacity-100" : "opacity-20"}`}
              imageSize={24}
            />
          ))}
        </div>

        <div className="mt-auto flex flex-col items-start justify-between gap-2 pt-2 md:flex-row md:items-center md:gap-4">
          <div className="flex items-baseline gap-2">
            <span className="inline-flex items-baseline font-heading text-xl font-bold text-black 2xl:text-2xl">
              <span aria-hidden className="mr-0.5">
                ₹
              </span>
              {course.price.toLocaleString("en-IN")}
            </span>
            {course.originalPrice > course.price ? (
              <span className="inline-flex items-baseline font-heading text-lg text-base-300 line-through">
                <span aria-hidden className="mr-0.5">
                  ₹
                </span>
                {course.originalPrice.toLocaleString("en-IN")}
              </span>
            ) : null}
          </div>
          <Link
            href={`/${course.category}/${course.slug}`}
            className="inline-flex items-center justify-center rounded-full bg-primary-700 px-6 py-3 font-medium text-white transition hover:bg-primary-500"
          >
            Buy Course
          </Link>
        </div>
      </div>
    </article>
  );
}
