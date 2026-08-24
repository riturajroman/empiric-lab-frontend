import SectionBadge from "@/components/ui/SectionBadge";
import { getCourseCategories, getCourses } from "@/data/home";
import CoursesGrid from "./CoursesGrid";

export default async function CoursesSection() {
  const [courses, categories] = await Promise.all([getCourses(), getCourseCategories()]);

  return (
    <section className="scroll-mt-16 bg-white py-16 sm:py-20" id="home-courses">
      <span id="courses" className="relative -top-24 block invisible" />
      <div className="container flex flex-col items-center gap-4 text-center">
        <SectionBadge>OUR COURSES</SectionBadge>
        <h2 className="font-heading text-3xl font-bold text-black sm:text-4xl">
          Explore Our All Popular Courses
        </h2>
      </div>

      <div className="container mx-auto mt-10">
        <CoursesGrid courses={courses} categories={categories} />
      </div>
    </section>
  );
}
