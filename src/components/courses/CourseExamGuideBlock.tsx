import type { CourseExamGuideData } from "@/types/courses";

export default function CourseExamGuideBlock({ data }: { data: CourseExamGuideData }) {
  return (
    <section
      id="exam-guide"
      className="scroll-mt-24.5 rounded-2xl bg-white p-6 shadow-[-1px_5px_2px_rgba(0,0,0,0.2)] sm:p-8"
    >
      <span className="inline-flex w-fit items-center rounded-full border border-primary-700 px-2 py-1 text-base font-medium text-primary-700">
        {data.badge}
      </span>
      <h2 className="mt-2 font-heading text-[28px] font-bold text-black sm:text-[32px]">
        {data.title}
      </h2>
      {data.description && (
        <p className="mt-1 max-w-3xl text-base font-medium text-gray-500">{data.description}</p>
      )}

      <div className="mt-8 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-[0_4px_2px_rgba(0,0,0,0.25)]">
        <div className="grid grid-cols-2 gap-px bg-black/10 lg:grid-cols-4">
          {data.stats.map((stat) => (
            <div key={stat.id} className="bg-white px-3 py-4 sm:px-4">
              <p className="text-[10px] font-bold tracking-wide text-gray-400 uppercase">
                {stat.label}
              </p>
              <p className="mt-1 text-base font-medium text-gray-800">{stat.value}</p>
              <p className="mt-0.5 text-[11px] leading-snug text-gray-500">{stat.hint}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
