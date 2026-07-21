import Image from "next/image";
import type { ConsultingFrameworkStage } from "@/types/consulting";

export default function ConsultingFrameworkCard({ stage }: { stage: ConsultingFrameworkStage }) {
  return (
    <article className="relative flex h-full flex-col gap-6 rounded-4xl border border-[rgba(0,0,0,0.13)] border-b-4 border-l-4 bg-[#E8F2FF] px-8 pt-8 pb-9 backdrop-blur-[6px]">
      <span
        className="inline-flex size-12 items-center justify-center rounded-4xl shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1),0_4px_6px_-4px_rgba(0,0,0,0.1)]"
        style={{ backgroundColor: stage.iconBg }}
      >
        <span className="relative size-5.5 overflow-hidden">
          <Image src={stage.icon} alt="" fill className="object-contain" />
        </span>
      </span>

      <div>
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium tracking-[1.2px] text-[#003FE1] uppercase">
            {stage.stage}
          </p>
          <span className="text-[32px] leading-[38.4px] font-semibold tracking-tight text-[rgba(47,91,255,0.76)] opacity-20">
            {stage.number}
          </span>
        </div>
        <h3 className="mt-2 text-2xl leading-[31.2px] font-semibold tracking-tight text-[#191B24]">
          {stage.title}
        </h3>
        <p className="mt-2 text-sm leading-5 text-[#424752]">{stage.description}</p>
      </div>

      <div className="mt-auto pt-4">
        <div className="h-1 overflow-hidden rounded-full bg-[#B9C3FF]">
          <div className="h-full rounded-full bg-[#003FE1]" style={{ width: `${stage.progress}%` }} />
        </div>
      </div>
    </article>
  );
}
