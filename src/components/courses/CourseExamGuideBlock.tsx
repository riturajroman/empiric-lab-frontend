import type { CourseExamGuideData } from "@/types/courses";
import { CARD_SHELL, SECTION_LABEL_BLUE } from "./courseBodyStyles";

export default function CourseExamGuideBlock({ data }: { data: CourseExamGuideData }) {
  return (
    <section id="exam-guide" className={CARD_SHELL}>
      <p className={SECTION_LABEL_BLUE}>{data.badge}</p>
      <h2 className="mt-3 font-heading text-xl font-bold text-slate-900 sm:text-2xl lg:text-[26px] lg:leading-snug">
        {data.title}
      </h2>
      {data.description && (
        <p className="mt-2 text-base leading-relaxed text-black">{data.description}</p>
      )}

      {data.stats.length > 0 && (
        <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 border-y border-black/10 py-6 lg:grid-cols-4 lg:gap-x-8">
          {data.stats.map((stat) => (
            <div key={stat.id}>
              <p className="text-[10px] font-bold tracking-wide text-black/50 uppercase">
                {stat.label}
              </p>
              <p className="mt-1 text-base font-semibold text-black">{stat.value}</p>
              <p className="mt-0.5 text-[11px] leading-snug text-black/70">{stat.hint}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
