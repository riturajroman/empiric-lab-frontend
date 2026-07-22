import CourseExploreCard from "@/components/courses/CourseExploreCard";
import type { Course } from "@/types/home";

type CategoryCoursesGridProps = {
  courses: Course[];
  categoryLabel: string;
};

export default function CategoryCoursesGrid({
  courses,
  categoryLabel,
}: CategoryCoursesGridProps) {
  return (
    <div>
      <h2 className="font-heading text-2xl font-bold tracking-tight text-[#0A192F] sm:text-3xl lg:text-[34px]">
        Discover our {categoryLabel} courses
      </h2>

      {courses.length === 0 ? (
        <p className="mt-10 py-8 text-center text-base text-[#64748B]">
          Courses for this category will be available soon.
        </p>
      ) : (
        <div className="mt-8 grid grid-cols-1 items-start gap-6 sm:mt-10 md:grid-cols-2 md:gap-7 xl:grid-cols-3 xl:gap-8">
          {courses.map((course, index) => (
            <CourseExploreCard
              key={course.id}
              course={course}
              priority={index === 0}
            />
          ))}
        </div>
      )}
    </div>
  );
}
