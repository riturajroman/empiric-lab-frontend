import { getCourses } from "@/data/home";
import CourseExploreCard from "@/components/courses/CourseExploreCard";

type BlogCoursesSectionProps = {
  title: string;
  subtitle: string;
};

export default async function BlogCoursesSection({ title, subtitle }: BlogCoursesSectionProps) {
  const courses = await getCourses();
  const visible = courses.slice(0, 3);

  return (
    <section className="pb-16 bg-[#F8F9FB]">
      <div className="container">
        <div className="max-w-3xl">
          <h2 className="font-heading text-2xl font-bold text-[#0A192F] sm:text-3xl lg:text-[34px]">
            {title}
          </h2>
          <p className="mt-2 text-sm text-slate-500 sm:text-base">{subtitle}</p>
        </div>

        <div className="mt-8 grid grid-cols-1 items-start gap-6 sm:mt-10 md:grid-cols-2 md:gap-7 xl:grid-cols-3 xl:gap-8">
          {visible.map((course) => (
            <CourseExploreCard key={course.id} course={course} />
          ))}
        </div>
      </div>
    </section>
  );
}
