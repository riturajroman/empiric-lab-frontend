import type { CourseObjectivesData } from "@/types/courses";
import { BODY_ICON_MAP, CARD_SHELL, SECTION_LABEL_ORANGE } from "./courseBodyStyles";

export default function CourseObjectivesBlock({ data }: { data: CourseObjectivesData }) {
  return (
    <section id="learning-objectives" className={CARD_SHELL}>
      <p className={SECTION_LABEL_ORANGE}>{data.badge}</p>
      <h2 className="mt-3 font-heading text-xl font-bold text-slate-900 sm:text-2xl lg:text-[26px] lg:leading-snug">
        {data.title}
      </h2>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
        {data.items.map((item) => {
          const Icon = BODY_ICON_MAP[item.icon] ?? BODY_ICON_MAP.lightbulb;
          return (
            <article
              key={item.id}
              className="relative flex items-start gap-4 rounded-4xl border border-[#c4c5d9]/30 bg-white p-5 shadow-[0_4px_10px_rgba(31,41,55,0.04),0_2px_2px_rgba(31,41,55,0.02)] sm:p-6"
            >
              <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-full bg-linear-to-b from-[#1d349a] to-[#0a1234] sm:size-16">
                <Icon className="size-6 text-white" strokeWidth={2} />
              </span>
              <div className="min-w-0 flex-1 pr-6">
                <h3 className="font-heading text-sm font-bold text-slate-900 sm:text-base">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-5.25 text-[#434656]">{item.description}</p>
              </div>
              <span className="absolute -top-3 -right-3 inline-flex size-10 items-center justify-center rounded-full bg-secondary-700 text-base font-bold text-white shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),0_2px_4px_-2px_rgba(0,0,0,0.1)]">
                {item.number}
              </span>
            </article>
          );
        })}
      </div>
    </section>
  );
}
