import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { InnerBlogCourseCtaData } from "@/types/innerblog";

/** Sidebar “Recommended next step” course promo — shared across all inner blog posts. */
export default function InnerBlogCourseCta({
  data,
}: {
  data: InnerBlogCourseCtaData;
}) {
  if (!data.title && !data.image) return null;

  return (
    <aside className="overflow-hidden rounded-2xl border border-slate-200 bg-[#F7F8FA] shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="h-1 w-full bg-[#E8A317]" aria-hidden />
      <div className="flex flex-col gap-4 p-5 sm:p-6">
        {data.eyebrow ? (
          <p className="text-[11px] font-bold tracking-[0.08em] text-[#A07831] uppercase">
            {data.eyebrow}
          </p>
        ) : null}

        <div className="flex items-center gap-3.5">
          {data.image ? (
            <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-white ring-1 ring-slate-200/80 sm:size-18">
              <Image
                src={data.image}
                alt={data.imageAlt || data.title}
                fill
                sizes="72px"
                className="object-cover"
              />
            </div>
          ) : null}
          {data.title ? (
            <h3 className="font-heading min-w-0 flex-1 text-base leading-snug font-medium text-[#0A1751]">
              {data.title}
            </h3>
          ) : null}
        </div>

        {data.description ? (
          <p className="line-clamp-2 text-sm leading-relaxed text-slate-500">
            {data.description}
          </p>
        ) : null}

        <Link
          href={data.ctaHref || "/safe"}
          className="inline-flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl bg-[#0A1751] px-4 py-3.5 text-sm font-bold text-white transition hover:brightness-110"
        >
          <span>{data.ctaLabel || "Explore course"}</span>
          <ArrowRight className="size-4 shrink-0" strokeWidth={2.5} />
        </Link>
      </div>
    </aside>
  );
}
