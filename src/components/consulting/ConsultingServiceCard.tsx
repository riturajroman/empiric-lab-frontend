"use client";

import Image from "next/image";
import type { ConsultingServiceCard as ConsultingServiceCardData } from "@/types/consulting";
import { useConsultingEnquiry } from "./ConsultingEnquiryProvider";

export default function ConsultingServiceCard({ card }: { card: ConsultingServiceCardData }) {
  const { openWorkshopModal } = useConsultingEnquiry();
  const isOrange = card.accent === "orange";

  return (
    <article
      className={`flex h-full flex-col rounded-4xl border-x border-b px-8 pt-9 pb-8 backdrop-blur-[6px] ${
        isOrange ? "border-[#EA4E1A] border-t-4" : "border-[#003FE1] border-t-4"
      }`}
      style={{
        backgroundImage: "linear-gradient(180deg, #1D56A4 0%, #0B213E 100%)",
      }}
    >
      <span className="mb-6 inline-flex size-14 items-center justify-center rounded-4xl bg-white">
        <span className="relative size-6 overflow-hidden">
          <Image src={card.icon} alt="" fill className="object-contain" />
        </span>
      </span>

      <h3 className="mb-4 text-2xl leading-[31.2px] font-semibold tracking-tight text-white">
        {card.title}
      </h3>

      <ul className="flex flex-1 flex-col gap-4">
        {card.items.map((item) => (
          <li key={item} className="flex items-start gap-4 text-base leading-6 text-white">
            <span className="relative mt-0.5 size-5.5 shrink-0 overflow-hidden">
              <Image
                src="/images/consulting/services/check-orange.svg"
                alt=""
                fill
                className="object-contain"
              />
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => openWorkshopModal(card.title)}
        className="mt-8 inline-flex cursor-pointer items-center gap-1 text-left text-base text-[#FF835A] transition hover:brightness-110"
      >
        {card.ctaLabel}
        <span className="relative size-4 overflow-hidden">
          <Image
            src="/images/consulting/services/arrow.svg"
            alt=""
            fill
            className="object-contain"
          />
        </span>
      </button>
    </article>
  );
}
