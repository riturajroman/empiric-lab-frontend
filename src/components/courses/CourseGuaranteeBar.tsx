import Image from "next/image";
import { ShieldCheck } from "lucide-react";
import type { CourseGuaranteeBarData } from "@/types/courses";

type CourseGuaranteeBarProps = {
  data: CourseGuaranteeBarData;
};

function PartnerBadge({ data }: { data: CourseGuaranteeBarData }) {
  const alt = data.partnerLogoAlt || data.partnerTitle || "Partner";
  if (data.partnerLogo) {
    return (
      <div className="relative h-14 w-45 shrink-0 overflow-hidden rounded-md bg-white">
        <Image src={data.partnerLogo} alt={alt} fill className="object-contain p-1.5" sizes="180px" />
      </div>
    );
  }

  const title = data.badgeTitle || "SAFe";
  const eyebrow = data.badgeEyebrow || "Provided by";
  const subtitle = data.badgeSubtitle || "Scaled Agile";

  return (
    <div
      className="flex h-13 w-42 shrink-0 flex-col justify-center rounded-md bg-[#0B3D4A] px-3 py-2 text-white sm:h-14 sm:w-45"
      role="img"
      aria-label={alt}
    >
      <div className="flex items-end gap-2">
        <span className="font-heading text-[15px] leading-none font-bold tracking-wide">{title}</span>
        <span className="pb-0.5 text-[8px] font-semibold tracking-[0.08em] text-[#9FE3D8] uppercase">
          {eyebrow}
        </span>
      </div>
      <span className="mt-1 text-[10px] font-semibold tracking-[0.12em] uppercase">{subtitle}</span>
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
            <p className="mt-0.5 text-[12px] leading-relaxed text-black sm:text-[13px]">
              {data.guaranteeDescription}
            </p>
          </div>
        </div>

        <div className="hidden h-12 w-px shrink-0 bg-[#DDD6FE] lg:mx-5 lg:block xl:mx-6" />

        <div className="min-w-0 flex-1 border-t border-[#E4E0F5] pt-4 lg:border-t-0 lg:pt-0">
          <p className="text-sm font-bold text-[#001533] sm:text-[15px]">{data.partnerTitle}</p>
          <p className="mt-0.5 text-[12px] leading-relaxed text-black sm:text-[13px]">
            {data.partnerDescription}
          </p>
        </div>

        <div className="hidden h-12 w-px shrink-0 bg-[#DDD6FE] lg:mx-5 lg:block xl:mx-6" />

        <div className="flex shrink-0 items-center border-t border-[#E4E0F5] pt-4 lg:border-t-0 lg:pt-0">
          <PartnerBadge data={data} />
        </div>
      </div>
    </div>
  );
}
