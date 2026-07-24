import { getCourseHighlightsData } from "@/data/courses";
import CourseGlanceCard from "./CourseGlanceCard";
import CourseHighlightList from "./CourseHighlightList";

export default async function CourseHighlightsSection({
  courseSlug = "",
}: {
  courseSlug?: string;
}) {
  const data = await getCourseHighlightsData(courseSlug);

  return (
    <section className="relative overflow-hidden bg-gray-100">
      <div className="container relative py-12 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,62fr)_minmax(0,38fr)] lg:gap-10 xl:gap-12">
          <div className="relative min-w-0">
            <span className="inline-flex w-fit items-center rounded-full border border-primary-700 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-primary-700 sm:text-xs">
              {data.badge}
            </span>

            <h2 className="mt-4 font-heading text-[28px] leading-none font-bold tracking-tight text-base-700 uppercase sm:mt-5 sm:text-4xl lg:text-[42px] xl:text-[46px]">
              {data.heading}
            </h2>

            <div className="mt-7 sm:mt-8 lg:mt-9">
              <CourseHighlightList items={data.items} />
            </div>
          </div>

          <div className="relative min-w-0 lg:sticky lg:top-28">
            <CourseGlanceCard data={data.glance} />
          </div>
        </div>
      </div>
    </section>
  );
}
