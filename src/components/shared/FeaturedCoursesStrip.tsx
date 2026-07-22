import CourseExploreCard from "@/components/courses/CourseExploreCard";
import type { Course } from "@/types/home";

type FeaturedCoursesStripProps = {
  courses: Course[];
  heading?: string;
  subtext?: string;
  /** Hard cap — defaults to 3 */
  limit?: number;
};

export default function FeaturedCoursesStrip({
  courses,
  heading = "Explore Related Courses",
  subtext = "Upskill with our most popular certification programs.",
  limit = 3,
}: FeaturedCoursesStripProps) {
  const items = courses.slice(0, limit);

  if (items.length === 0) return null;

  return (
    <section className="bg-[#F8F9FB] pt-4 pb-6 sm:pt-6 sm:pb-8 lg:pt-8 lg:pb-10">
      <div className="container">
        <div className="max-w-2xl">
          <h2 className="font-heading text-2xl font-bold tracking-tight text-[#0A192F] sm:text-3xl lg:text-[34px]">
            {heading}
          </h2>
          {subtext ? (
            <p className="mt-2 text-base leading-7 text-[#64748B] sm:text-lg">{subtext}</p>
          ) : null}
        </div>

        <div className="mt-8 grid grid-cols-1 items-start gap-6 sm:mt-10 md:grid-cols-2 md:gap-7 xl:grid-cols-3 xl:gap-8">
          {items.map((course, index) => (
            <CourseExploreCard
              key={course.id}
              course={course}
              priority={index === 0}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
