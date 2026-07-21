import Image from "next/image";
import type { CorporateAudienceCard as CorporateAudienceCardData } from "@/types/corporate";

export default function CorporateAudienceCard({ card }: { card: CorporateAudienceCardData }) {
  return (
    <div
      className={`w-full rounded-4xl border p-5 backdrop-blur-[6px] sm:p-6 ${
        card.accent
          ? "border-[#003fe1] border-l-4 bg-white/13"
          : "border-white/10 bg-white/13"
      }`}
    >
      <div className="flex gap-4">
        <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full border border-[#00438e] bg-[#00438e]">
          <Image src={card.icon} alt="" width={24} height={24} className="size-5 object-contain" />
        </span>
        <div className="min-w-0">
          <h3 className="font-heading text-xl font-semibold tracking-tight text-white sm:text-2xl">
            {card.title}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-white/95 sm:text-base sm:leading-6.5">
            {card.description}
          </p>
        </div>
      </div>
    </div>
  );
}
