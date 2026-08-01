import { Award, Handshake, Lightbulb, Star, type LucideIcon } from "lucide-react";
import type { CorporateWhyCard as CorporateWhyCardData } from "@/types/corporate";

const CARD_ICONS: Record<string, { lead: LucideIcon; watermark: LucideIcon }> = {
  experiential: { lead: Lightbulb, watermark: Lightbulb },
  experts: { lead: Award, watermark: Award },
  partnership: { lead: Handshake, watermark: Star },
};

export default function CorporateWhyCard({ card }: { card: CorporateWhyCardData }) {
  const icons = CARD_ICONS[card.id] ?? { lead: Star, watermark: Star };
  const LeadIcon = icons.lead;
  const WatermarkIcon = icons.watermark;

  return (
    <article className="relative flex h-full flex-col items-center rounded-2xl border border-[rgba(0,67,142,0.1)] bg-white px-6 pt-7 pb-5 shadow-[-2px_4px_8px_rgba(0,0,0,0.12)] sm:px-8">
      <span className="inline-flex size-16 items-center justify-center rounded-full bg-[#00438E] shadow-[inset_0_2px_4px_rgba(0,0,0,0.05)] sm:size-20">
        <LeadIcon className="size-7 text-white sm:size-8" strokeWidth={1.6} aria-hidden />
      </span>

      <h3 className="mt-5 text-center font-heading text-base font-bold text-[#00438E] uppercase sm:mt-6 sm:text-lg">
        {card.title}
      </h3>

      <p className="mt-3 flex-1 text-center text-sm leading-6.5 text-[#424752] sm:mt-4 sm:text-base">
        {card.description}
      </p>

      <div className="mt-4 flex items-end justify-center opacity-80 sm:mt-5">
        <WatermarkIcon className="size-8 text-[#5B9BD5] sm:size-9" strokeWidth={1.5} aria-hidden />
      </div>
    </article>
  );
}
