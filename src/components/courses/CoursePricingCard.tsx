import Image from "next/image";
import { ArrowRight, Check, Headphones } from "lucide-react";
import type { CoursePricingCardData } from "@/types/courses";
import CmsIcon from "@/components/ui/CmsIcon";
import HashScrollLink from "@/components/ui/HashScrollLink";
import { INFO_TONE_STYLES, ORANGE_GRADIENT } from "./courseStyles";

type CoursePricingCardProps = {
  data: CoursePricingCardData;
};

export default function CoursePricingCard({ data }: CoursePricingCardProps) {
  return (
    <aside className="w-full overflow-hidden rounded-2xl bg-white shadow-[0_12px_40px_rgba(15,23,42,0.1)] ring-1 ring-black/5">
      <div className="relative aspect-16/11 w-full overflow-hidden">
        <Image
          src={data.image}
          alt={data.imageAlt}
          fill
          sizes="(min-width: 1024px) 45vw, 100vw"
          className="object-cover"
          priority
        />
        <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-[#001533]/90 px-3 py-1.5 text-[10px] font-semibold tracking-[0.04em] text-white uppercase sm:text-[11px]">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-red-400 opacity-50" />
            <span className="relative inline-flex size-2 rounded-full bg-[#EF4444]" />
          </span>
          {data.liveBadge}
        </div>
      </div>

      <div className="flex flex-col gap-5 p-5 sm:p-6">
        {Boolean(data.price != null && Number(data.price) > 0) && (
          <>
            <div>
              {data.feeLabel ? (
                <p className="text-[11px] font-semibold tracking-[0.12em] text-black uppercase">
                  {data.feeLabel}
                </p>
              ) : null}
              <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
                <p className="inline-flex items-baseline font-heading text-[28px] leading-none font-bold text-[#001533] sm:text-[32px]">
                  <span aria-hidden className="mr-0.5">
                    ₹
                  </span>
                  {Number(data.price).toLocaleString("en-IN")}
                </p>
                {typeof data.originalPrice === "number" &&
                data.originalPrice > Number(data.price) ? (
                  <p className="inline-flex items-baseline font-heading text-lg text-[#9CA3AF] line-through sm:text-xl">
                    <span aria-hidden className="mr-0.5">
                      ₹
                    </span>
                    {data.originalPrice.toLocaleString("en-IN")}
                  </p>
                ) : null}
                {data.examFeeBadge ? (
                  <span className="rounded-full border border-[#FFD4B8] bg-[#FFF1E7] px-2.5 py-1 text-xs font-semibold text-[#C2410C]">
                    {data.examFeeBadge}
                  </span>
                ) : null}
              </div>
            </div>

            <div className="h-px w-full bg-[#EEF2F6]" />
          </>
        )}

        <ul className="flex flex-col gap-3.5">
          {data.features.map((feature) => {
            const tone = INFO_TONE_STYLES[feature.tone] ?? INFO_TONE_STYLES.purple;
            return (
              <li key={feature.id} className="flex items-start gap-3 text-sm text-black">
                <span
                  className={`mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full ${tone.bg}`}
                >
                  <CmsIcon icon={feature.icon} className={`size-4 ${tone.icon}`} strokeWidth={2} />
                </span>
                <span className="pt-1 leading-snug">{feature.label}</span>
              </li>
            );
          })}
        </ul>

        <HashScrollLink
          href={data.ctaHref}
          className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold sm:text-[15px] ${ORANGE_GRADIENT}`}
        >
          {data.ctaLabel}
          <ArrowRight className="size-4" strokeWidth={2.4} />
        </HashScrollLink>

        <div className="flex flex-col gap-2.5 text-[10px] text-black sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-2 sm:gap-y-2 justify-between">
          <span className="inline-flex items-center gap-1.5">
            <Check className="size-3.5 text-[#FF6B00]" strokeWidth={2.6} />
            {data.noPrereqLabel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Headphones className="size-3.5 text-[#FF6B00]" strokeWidth={2.2} />
            {data.advisorLabel}
          </span>
        </div>
      </div>
    </aside>
  );
}
