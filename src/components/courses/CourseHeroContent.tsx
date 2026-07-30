import Link from "next/link";
import { ArrowRight, Award, CalendarDays } from "lucide-react";
import type { CourseHeroData } from "@/types/courses";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import DownloadBrochureButton from "@/components/shared/DownloadBrochureButton";
import CourseHeroHighlights from "./CourseHeroHighlights";
import CourseInfoGrid from "./CourseInfoGrid";
import { ORANGE_GRADIENT } from "./courseStyles";
import { courseTitleGap, formatCourseTitleParts } from "@/data/courseHeroCms";

type CourseHeroContentProps = {
  data: CourseHeroData;
};

export default function CourseHeroContent({ data }: CourseHeroContentProps) {
  const before = data.titleBefore ?? "";
  const highlight = data.titleHighlight ?? "";
  const after = data.titleAfter ?? "";

  return (
    <div className="flex min-w-0 flex-col gap-5 lg:pr-2 lg:gap-6">
      <Breadcrumbs items={data.breadcrumbs} />

      <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#FFF1E7] px-3 py-1.5 text-[11px] font-bold tracking-wider text-[#FF6B00] uppercase sm:text-xs">
        <span className="inline-flex size-5 items-center justify-center rounded-full bg-[#FF6B00]">
          <Award className="size-3 text-white" strokeWidth={2.4} />
        </span>
        {data.badge}
      </span>

      <div>
        <h1 className="font-heading text-[24px] leading-[1.2] font-bold tracking-tight text-balance text-[#001533] sm:text-[30px] sm:leading-[1.18] lg:text-[34px] lg:leading-[1.15] xl:text-[36px]">
          {before}
          {courseTitleGap(before, highlight)}
          <span
            className="bg-clip-text text-transparent"
            style={{
              backgroundImage: "linear-gradient(90deg, #8A3FFC 0%, #E52E71 100%)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
            }}
          >
            {highlight}
          </span>
          {courseTitleGap(highlight, after)}
          {after}
        </h1>
        <div className="mt-3 h-0.75 w-9 rounded-full bg-[#FF6B00]" aria-hidden />
      </div>

      <p className="max-w-136 text-[14px] leading-relaxed text-black sm:text-[15px] sm:leading-[1.65]">
        {data.description}
      </p>

      <CourseInfoGrid items={data.infoItems} />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3">
        <Link
          href={data.primaryCta.href}
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold whitespace-nowrap sm:text-[15px] ${ORANGE_GRADIENT}`}
        >
          <CalendarDays className="size-4.5" strokeWidth={2.2} />
          {data.primaryCta.label}
          <ArrowRight className="size-4" strokeWidth={2.4} />
        </Link>

        <DownloadBrochureButton
          label={data.secondaryCta.label}
          resourceTitle={formatCourseTitleParts(before, highlight, after)}
          courseId={data.courseId}
          pdfs={data.brochurePdfs}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#001533] bg-white px-5 py-3.5 text-sm font-bold whitespace-nowrap text-[#001533] transition hover:bg-white/80 sm:text-[15px]"
        />
      </div>

      <CourseHeroHighlights items={data.highlights} />
    </div>
  );
}

