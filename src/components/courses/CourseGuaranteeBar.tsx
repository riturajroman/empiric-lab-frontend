import { ShieldCheck } from "lucide-react";
import type { CourseGuaranteeBarData } from "@/types/courses";

type CourseGuaranteeBarProps = {
  data: CourseGuaranteeBarData;
};

function SafeProvidedLogo({ alt }: { alt: string }) {
  return (
    <div
      className="flex h-[52px] w-[168px] shrink-0 flex-col justify-center rounded-md bg-[#0B3D4A] px-3 py-2 text-white sm:h-[56px] sm:w-[180px]"
      role="img"
      aria-label={alt}
    >
      <div className="flex items-end gap-2">
        <span className="font-heading text-[15px] leading-none font-bold tracking-wide">SAFe</span>
        <span className="pb-0.5 text-[8px] font-semibold tracking-[0.08em] text-[#9FE3D8] uppercase">
          Provided by
        </span>
      </div>
      <span className="mt-1 text-[10px] font-semibold tracking-[0.12em] uppercase">Scaled Agile</span>
    </div>
  );
}

export default function CourseGuaranteeBar({ data }: CourseGuaranteeBarProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E4E0F5] bg-[#F4F1FF] shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
      <div className="flex flex-col gap-4 px-4 py-4 sm:px-5 sm:py-5 lg:flex-row lg:items-center lg:gap-0 lg:px-6">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white sm:size-10">
            <ShieldCheck className="size-5 text-[#7C3AED]" strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#001533] sm:text-[15px]">{data.guaranteeTitle}</p>
            <p className="mt-0.5 text-[12px] leading-relaxed text-[#64748B] sm:text-[13px]">
              {data.guaranteeDescription}
            </p>
          </div>
        </div>

        <div className="hidden h-12 w-px shrink-0 bg-[#DDD6FE] lg:mx-5 lg:block xl:mx-6" />

        <div className="min-w-0 flex-1 border-t border-[#E4E0F5] pt-4 lg:border-t-0 lg:pt-0">
          <p className="text-sm font-bold text-[#001533] sm:text-[15px]">{data.partnerTitle}</p>
          <p className="mt-0.5 text-[12px] leading-relaxed text-[#64748B] sm:text-[13px]">
            {data.partnerDescription}
          </p>
        </div>

        <div className="hidden h-12 w-px shrink-0 bg-[#DDD6FE] lg:mx-5 lg:block xl:mx-6" />

        <div className="flex shrink-0 items-center border-t border-[#E4E0F5] pt-4 lg:border-t-0 lg:pt-0">
          <SafeProvidedLogo alt={data.partnerLogoAlt} />
        </div>
      </div>
    </div>
  );
}
