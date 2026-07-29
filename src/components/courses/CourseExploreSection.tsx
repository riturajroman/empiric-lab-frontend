import { getExploreCoursesFromOtherCategories } from "@/data/category";
import CourseExploreCard from "./CourseExploreCard";

type Props = {
  /** Omit courses from this category — show other tracks instead. */
  excludeCategory: string;
};

export default async function CourseExploreSection({ excludeCategory }: Props) {
  const visible = await getExploreCoursesFromOtherCategories(excludeCategory, 3);

  if (visible.length === 0) return null;

  return (
    <section className="py-14 sm:py-16 lg:py-20">
      <div className="container">
        <span className="inline-flex w-fit items-center rounded-full border border-primary-700 px-4 py-1.5 text-sm font-medium text-primary-700">
          Batch Schedule
        </span>

        <h2 className="mt-5 font-heading text-3xl font-bold tracking-tight text-black sm:text-4xl">
          Explore Our All Popular Courses
        </h2>

        <div className="mt-10 grid grid-cols-1 items-start gap-6 sm:mt-12 md:grid-cols-2 md:gap-7 xl:grid-cols-3 xl:gap-8">
          {visible.map((course) => (
            <CourseExploreCard key={`${course.category}-${course.id}`} course={course} />
          ))}
        </div>
      </div>
    </section>
  );
}
