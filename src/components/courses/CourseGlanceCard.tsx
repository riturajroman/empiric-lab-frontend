"use client";

import type { CourseHighlightsData, CoursePdfFile } from "@/types/courses";
import DownloadCurriculumButton from "@/components/shared/DownloadCurriculumButton";
import { ORANGE_GRADIENT } from "./courseStyles";

type CourseGlanceCardProps = {
  data: CourseHighlightsData["glance"];
  courseTitle: string;
  courseId?: string;
  pdfs?: CoursePdfFile[];
};

export default function CourseGlanceCard({
  data,
  courseTitle,
  courseId,
  pdfs = [],
}: CourseGlanceCardProps) {
  return (
    <aside
      className="flex flex-col rounded-2xl p-6 shadow-[0_16px_40px_rgba(15,23,42,0.16)] sm:p-7"
      style={{
        backgroundImage: "linear-gradient(180deg, var(--color-primary-700) 0%, #0C2445 100%)",
      }}
    >
      <h3 className="font-heading text-xl text-center font-bold text-white">{data.title}</h3>

      <dl className="mt-6 flex flex-col">
        {data.rows.map((row, index) => (
          <div
            key={row.id}
            className={`flex items-start justify-between gap-4 py-3.5 ${
              index < data.rows.length - 1 ? "border-b border-white/20" : ""
            }`}
          >
            <dt className="text-sm font-medium text-white">{row.label}</dt>
            <dd className="max-w-[55%] text-right text-sm font-medium text-secondary-300">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      <DownloadCurriculumButton
        label={data.ctaLabel}
        courseTitle={courseTitle}
        courseId={courseId}
        pdfs={pdfs}
        showIcon={false}
        className={`mt-6 inline-flex w-full cursor-pointer items-center justify-center rounded-xl px-6 py-3.5 text-lg font-bold ${ORANGE_GRADIENT}`}
      />
    </aside>
  );
}
