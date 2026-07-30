"use client";

import Image from "next/image";
import type { ConsultingWorkshopAction } from "@/types/consulting";
import { useConsultingEnquiry } from "./ConsultingEnquiryProvider";

export default function ConsultingWorkshopActionCard({
  action,
}: {
  action: ConsultingWorkshopAction;
}) {
  const { openWorkshopModal } = useConsultingEnquiry();
  const isPrimary = action.variant === "primary";

  return (
    <button
      type="button"
      onClick={() => openWorkshopModal(action.title)}
      className={`flex min-h-30.5 w-full cursor-pointer flex-col items-start rounded px-6 py-6 text-left transition hover:brightness-105 ${
        isPrimary
          ? "brand-gradient"
          : "border border-white/15 bg-[rgba(252,249,248,0.1)]"
      }`}
    >
      <span className="relative h-5 w-4.5 shrink-0 overflow-hidden">
        <Image src={action.icon} alt="" fill className="object-contain" />
      </span>
      <span className="mt-2 font-heading text-lg font-bold text-white">{action.title}</span>
      <span className="mt-0.5 text-sm text-white opacity-80">{action.description}</span>
    </button>
  );
}
