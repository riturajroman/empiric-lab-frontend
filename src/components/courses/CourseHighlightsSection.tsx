import { getCourseHighlightsData } from "@/data/courses";
import CourseGlanceCard from "./CourseGlanceCard";
import CourseHighlightList from "./CourseHighlightList";

export default async function CourseHighlightsSection({
  category = "",
  courseSlug = "",
}: {
  category?: string;
  courseSlug?: string;
}) {
  const data = await getCourseHighlightsData(courseSlug, category);

  return (
    <section className="relative overflow-hidden bg-gray-100">
      <div className="container relative py-12 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-[minmax(0,60fr)_minmax(0,40fr)]">
          <div className="relative min-w-0">
            <span className="inline-flex w-fit items-center rounded-full border border-primary-700 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-primary-700 sm:text-xs">
              {data.badge}
            </span>

            <h2 className="mt-4 font-heading text-[28px] leading-none font-bold tracking-tight capitalize text-base-700 sm:mt-5 sm:text-4xl">
              {data.heading}
            </h2>

            <div className="mt-7 sm:mt-8 lg:mt-9">
              <CourseHighlightList items={data.items} />
            </div>
          </div>

          <div className="relative min-w-0 lg:sticky lg:top-28">
            <CourseGlanceCard
              data={data.glance}
              courseTitle={data.courseTitle}
              courseId={data.courseId}
              pdfs={data.curriculumPdfs}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
