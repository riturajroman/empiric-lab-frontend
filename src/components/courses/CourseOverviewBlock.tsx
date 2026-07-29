"use client";

import CmsIcon from "@/components/ui/CmsIcon";
import type { CourseOverviewData } from "@/types/courses";
import { CARD_SHELL, SECTION_LABEL_ORANGE } from "./courseBodyStyles";

export default function CourseOverviewBlock({ data }: { data: CourseOverviewData }) {
  return (
    <section id="overview" className={CARD_SHELL}>
      <span className={SECTION_LABEL_ORANGE}>{data.badge}</span>

      <h2 className="mt-4 font-heading text-[28px] leading-tight font-bold text-black sm:text-[32px]">
        {data.title}
      </h2>

      <p className="mt-2 text-justify text-base leading-normal text-black sm:mt-2">
        {data.description}
      </p>

      <ul className="mt-8 grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2">
        {data.features.map((feature) => (
          <li key={feature.id} className="flex items-center gap-4 py-2">
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[#1D349A]">
              <CmsIcon
                icon={feature.icon || "lucide:check"}
                className="size-3.5 text-white"
                strokeWidth={3}
              />
            </span>
            <span className="text-base font-medium tracking-tight text-black">{feature.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
