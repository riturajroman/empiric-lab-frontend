import { Check } from "lucide-react";
import type { CourseOverviewData } from "@/types/courses";

export default function CourseOverviewBlock({ data }: { data: CourseOverviewData }) {
  return (
    <section
      id="overview"
      className="scroll-mt-20.5 rounded-3xl bg-white p-6 shadow-[-1px_4px_6px_rgba(0,0,0,0.25)] sm:p-8 lg:p-8"
    >
      <span className="inline-flex w-fit items-center rounded-full border border-secondary-700 px-2 py-1 text-base font-medium text-secondary-700">
        {data.badge}
      </span>

      <h2 className="mt-4 font-heading text-[28px] font-bold leading-tight text-black sm:text-[32px]">
        {data.title}
      </h2>

      <p className="mt-2 text-base leading-normal text-[#323232] text-justify sm:mt-2">
        {data.description}
      </p>

      <ul className="mt-8 grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2">
        {data.features.map((feature) => (
          <li key={feature.id} className="flex items-center gap-4 py-2">
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[#1D349A]">
              <Check className="size-3.5 text-white" strokeWidth={3} />
            </span>
            <span className="text-base font-medium tracking-tight text-[#323232]">{feature.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
