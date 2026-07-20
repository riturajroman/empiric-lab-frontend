import Link from "next/link";
import type { CourseHighlightsData } from "@/types/courses";
import { ORANGE_GRADIENT } from "./courseStyles";

type CourseGlanceCardProps = {
  data: CourseHighlightsData["glance"];
};

export default function CourseGlanceCard({ data }: CourseGlanceCardProps) {
  return (
    <aside
      className="flex h-full flex-col rounded-2xl p-6 shadow-[0_16px_40px_rgba(15,23,42,0.16)] sm:rounded-3xl sm:p-7 lg:p-8"
      style={{
        backgroundImage: "linear-gradient(180deg, var(--color-primary-700) 0%, #0C2445 100%)",
      }}
    >
      <h3 className="font-heading text-xl leading-snug font-bold text-white sm:text-[22px] lg:text-2xl">
        {data.title}
      </h3>

      <dl className="mt-6 flex flex-1 flex-col sm:mt-7">
        {data.rows.map((row, index) => (
          <div
            key={row.id}
            className={`flex items-start justify-between gap-4 py-3.5 sm:py-4 ${
              index < data.rows.length - 1 ? "border-b border-white/15" : ""
            }`}
          >
            <dt className="text-sm text-white/95 sm:text-[15px]">{row.label}</dt>
            <dd className="max-w-[55%] text-right text-sm font-semibold text-secondary-300 sm:text-[15px]">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      <Link
        href={data.ctaHref}
        className={`mt-7 inline-flex w-full items-center justify-center rounded-full px-6 py-3.5 text-sm font-bold sm:mt-8 sm:text-base ${ORANGE_GRADIENT}`}
      >
        {data.ctaLabel}
      </Link>
    </aside>
  );
}
