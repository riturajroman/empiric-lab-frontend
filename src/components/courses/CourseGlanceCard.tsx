import Link from "next/link";
import type { CourseHighlightsData } from "@/types/courses";
import { ORANGE_GRADIENT } from "./courseStyles";

type CourseGlanceCardProps = {
  data: CourseHighlightsData["glance"];
};

export default function CourseGlanceCard({ data }: CourseGlanceCardProps) {
  return (
    <aside
      className="flex flex-col rounded-2xl p-6 shadow-[0_16px_40px_rgba(15,23,42,0.16)] sm:p-7"
      style={{
        backgroundImage: "linear-gradient(180deg, var(--color-primary-700) 0%, #0C2445 100%)",
      }}
    >
      <h3 className="font-heading text-2xl font-bold text-white">{data.title}</h3>

      <dl className="mt-6 flex flex-col">
        {data.rows.map((row, index) => (
          <div
            key={row.id}
            className={`flex items-start justify-between gap-4 py-3.5 ${
              index < data.rows.length - 1 ? "border-b border-white/20" : ""
            }`}
          >
            <dt className="text-base font-bold text-white">{row.label}</dt>
            <dd className="max-w-[55%] text-right text-base font-bold text-secondary-300">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      <Link
        href={data.ctaHref}
        className={`mt-6 inline-flex w-full items-center justify-center rounded-xl px-6 py-3.5 text-lg font-bold ${ORANGE_GRADIENT}`}
      >
        {data.ctaLabel}
      </Link>
    </aside>
  );
}
