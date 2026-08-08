"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import CmsIcon from "@/components/ui/CmsIcon";
import PracticeTestLeadModal from "@/components/courses/PracticeTestLeadModal";
import type { CourseTestData } from "@/types/courses";
import { CARD_SHELL, ORANGE_GRADIENT } from "./courseBodyStyles";

type CourseTestBlockProps = {
  data: CourseTestData;
  courseTitle?: string;
  courseId?: string;
};

export default function CourseTestBlock({ data, courseTitle, courseId }: CourseTestBlockProps) {
  const [leadOpen, setLeadOpen] = useState(false);
  const resolvedTitle = courseTitle?.trim() || data.title;

  return (
    <section id="course-test" className={CARD_SHELL}>
      <h2 className="font-heading text-2xl font-bold leading-snug text-slate-900 sm:text-[28px] lg:text-[32px]">
        {data.title}
      </h2>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center -space-x-2.5">
          {data.avatars.map((src, index) => (
            <span
              key={`${src}-${index}`}
              className="relative inline-flex size-8 overflow-hidden rounded-full border-2 border-white bg-white shadow-sm sm:size-9"
              style={{ zIndex: data.avatars.length - index }}
            >
              <Image
                src={src}
                alt=""
                width={36}
                height={36}
                className="size-full scale-125 object-cover"
              />
            </span>
          ))}
          <span className="relative z-10 inline-flex size-8 items-center justify-center rounded-full border-2 border-white bg-[#EDE4FF] text-[11px] font-bold text-[#6B4EFF] sm:size-9 sm:text-xs">
            {data.enrolledExtra}
          </span>
        </div>
        <p className="text-sm font-medium text-slate-500 sm:text-[15px]">{data.enrolledLabel}</p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(220px,0.85fr)] lg:items-end">
        <ul className="flex flex-col gap-3">
          {data.domains.map((domain) => (
            <li
              key={domain.id}
              className="flex items-center gap-4 rounded-2xl bg-[#EEF0FF] px-4 py-3.5 sm:px-5 sm:py-4"
            >
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-linear-to-b from-[#1d349a] to-[#0a1234] sm:size-11">
                <CmsIcon
                  icon={domain.icon || "lucide:shield-check"}
                  className="size-5 text-white"
                  strokeWidth={2}
                />
              </span>
              <div className="min-w-0">
                <p className="font-heading text-sm font-bold text-slate-900 sm:text-base">
                  {domain.title}
                </p>
                <p className="mt-0.5 text-sm leading-snug text-slate-500">{domain.subtitle}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="flex flex-col items-start gap-3 lg:items-end">
          <span className="rounded-full bg-[#DCEBFF] px-4 py-1.5 text-sm font-semibold text-[#1D59AB]">
            {data.mockTestsLabel}
          </span>
          <div className="flex flex-wrap gap-2 lg:justify-end">
            <span className="rounded-full bg-[#EDE4FF] px-4 py-1.5 text-sm font-semibold text-[#6B4EFF]">
              {data.durationLabel}
            </span>
            <span className="rounded-full bg-[#FFE8D6] px-4 py-1.5 text-sm font-semibold text-[#C2410C]">
              {data.marksLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setLeadOpen(true)}
            className={`mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-bold sm:w-auto lg:min-w-52 ${ORANGE_GRADIENT}`}
          >
            Start Learning Now
            <ArrowRight className="size-4" strokeWidth={2.4} />
          </button>
        </div>
      </div>

      <PracticeTestLeadModal
        open={leadOpen}
        onClose={() => setLeadOpen(false)}
        courseTitle={resolvedTitle}
        courseId={courseId}
      />
    </section>
  );
}
