import Image from "next/image";
import { ArrowRight, CalendarDays } from "lucide-react";
import type { CourseHeroData, CoursePartnerStrip } from "@/types/courses";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import DownloadBrochureButton from "@/components/shared/DownloadBrochureButton";
import HashScrollLink from "@/components/ui/HashScrollLink";
import CourseHeroHighlights from "./CourseHeroHighlights";
import CourseInfoGrid from "./CourseInfoGrid";
import { ORANGE_GRADIENT } from "./courseStyles";
import { courseTitleGap, formatCourseTitleParts } from "@/data/courseHeroCms";

type CourseHeroContentProps = {
  data: CourseHeroData;
};

function PartnerStrip({ strip }: { strip: CoursePartnerStrip }) {
  const logos = strip.logos.filter((l) => l.src?.trim()).slice(0, 2);
  const hasCopy = Boolean(strip.accentText?.trim() || strip.title?.trim());
  if (logos.length === 0 && !hasCopy) return null;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
      {logos.length > 0 ? (
        <div className="flex shrink-0 items-center gap-3">
          {logos.map((logo) => (
            <div
              key={logo.id}
              className="relative flex items-center justify-center"
            >
              <Image
                src={logo.src}
                alt={logo.alt || "Partner logo"}
                width={1920}
                height={1080}
                priority
                className="w-auto object-contain h-11 sm:h-12 lg:h-20"
              />
            </div>
          ))}
        </div>
      ) : null}

      {hasCopy ? (
        <div className="min-w-0">
          {strip.accentText?.trim() ? (
            <p className="text-xs font-semibold text-[#FF6B00]">{strip.accentText}</p>
          ) : null}
          {strip.title?.trim() ? (
            <p className="text-base font-bold text-[#001533]">{strip.title}</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function HeroMetrics({ metrics }: { metrics: CourseHeroData["metrics"] }) {
  const items = metrics.filter((m) => m.value?.trim() || m.label?.trim());
  if (items.length === 0) return null;

  return (
    <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2 sm:gap-x-8">
      {items.map((metric) => (
        <p key={metric.id} className="text-[13px] leading-snug text-black/55 sm:text-sm">
          <span className="font-bold text-[#001533]">{metric.value}</span>
          {metric.label?.trim() ? ` ${metric.label}` : null}
        </p>
      ))}
    </div>
  );
}

export default function CourseHeroContent({ data }: CourseHeroContentProps) {
  const before = data.titleBefore ?? "";
  const highlight = data.titleHighlight ?? "";
  const after = data.titleAfter ?? "";

  return (
    <div className="flex min-w-0 flex-col gap-5 lg:pr-2 lg:gap-6">
      <Breadcrumbs items={data.breadcrumbs} />

      <PartnerStrip strip={data.partnerStrip} />

      <div>
        <h1 className="font-heading text-[24px] leading-[1.2] font-bold tracking-tight text-[#001533] sm:text-[30px] sm:leading-[1.18] lg:text-[34px] lg:leading-[1.15] xl:text-[36px]">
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

      <p className="text-[14px] leading-relaxed text-black sm:text-[15px] sm:leading-[1.65]">
        {data.description}
      </p>

      <CourseInfoGrid items={data.infoItems} />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3">
        <HashScrollLink
          href={data.primaryCta.href || "#batches"}
          className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold whitespace-nowrap sm:text-[15px] ${ORANGE_GRADIENT}`}
        >
          <CalendarDays className="size-4.5" strokeWidth={2.2} />
          {data.primaryCta.label}
          <ArrowRight className="size-4" strokeWidth={2.4} />
        </HashScrollLink>

        <DownloadBrochureButton
          label={data.secondaryCta.label}
          resourceTitle={formatCourseTitleParts(before, highlight, after)}
          courseId={data.courseId}
          pdfs={data.brochurePdfs}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#001533] bg-white px-5 py-3.5 text-sm font-bold whitespace-nowrap text-[#001533] transition hover:bg-white/80 sm:text-[15px]"
        />
      </div>

      <CourseHeroHighlights items={data.highlights} />

      <HeroMetrics metrics={data.metrics} />
    </div>
  );
}
