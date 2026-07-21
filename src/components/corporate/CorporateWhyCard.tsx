import Image from "next/image";
import type { CorporateWhyCard as CorporateWhyCardData } from "@/types/corporate";

export default function CorporateWhyCard({ card }: { card: CorporateWhyCardData }) {
  return (
    <article className="relative flex h-full flex-col items-center rounded-2xl border border-[rgba(0,67,142,0.1)] bg-white px-6 pt-8 pb-6 shadow-[-2px_4px_8px_rgba(0,0,0,0.12)] sm:px-8">
      <span className="inline-flex size-20 items-center justify-center rounded-full bg-[#00438E] shadow-[inset_0_2px_4px_rgba(0,0,0,0.05)]">
        <Image src={card.icon} alt="" width={36} height={36} className="size-8 object-contain" />
      </span>

      <h3 className="mt-6 text-center font-heading text-base font-bold text-[#00438E] uppercase sm:text-lg">
        {card.title}
      </h3>

      <p className="mt-4 flex-1 text-center text-sm leading-6.5 text-[#424752] sm:text-base">
        {card.description}
      </p>

      <div className="mt-6 flex min-h-19 items-end justify-center opacity-85">
        <Image
          src={card.watermark}
          alt=""
          width={28}
          height={76}
          className="h-19 w-auto object-contain"
        />
      </div>
    </article>
  );
}
