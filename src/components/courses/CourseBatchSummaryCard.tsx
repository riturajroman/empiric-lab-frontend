"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronRight, Globe, Minus, Plus, Sun, User } from "lucide-react";
import type { CourseBatchSummaryData } from "@/types/courses";
import { saveCheckoutCart } from "@/lib/checkout-cart";
import { ORANGE_GRADIENT } from "./courseBodyStyles";

type CourseBatchSummaryCardProps = {
  data: CourseBatchSummaryData;
  courseId?: string;
  courseSlug?: string;
  categorySlug?: string;
  courseTitle?: string;
};

export default function CourseBatchSummaryCard({
  data,
  courseId,
  courseSlug = "",
  categorySlug = "",
  courseTitle = "",
}: CourseBatchSummaryCardProps) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);

  function scrollToBatches() {
    const el = document.getElementById("batches");
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function enroll() {
    if (!courseId || !data.id) return;
    saveCheckoutCart({
      courseId,
      courseSlug,
      categorySlug,
      batchId: data.id,
      quantity,
      unitPrice: data.price,
      originalPrice: data.originalPrice,
      title: courseTitle,
      batchLabel: data.dateRange,
    });
    router.push("/checkout");
  }

  return (
    <>
      <aside
        className="overflow-hidden rounded-2xl p-4 sm:p-5"
        style={{
          backgroundImage: "linear-gradient(180deg, #FFFFFF 11.54%, #C2DCFF 100%)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-heading text-base font-bold tracking-tight text-[#001533]">
            {data.title}
          </h3>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary-700 px-2.5 py-1 text-[11px] font-bold text-white">
              <Sun className="size-3" strokeWidth={2.4} />
              {data.timingBadge}
            </span>
            {data.batchGuaranteed ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-xs">
                <Check className="size-3" strokeWidth={2.6} />
                Batch Guaranteed
              </span>
            ) : null}
          </div>
        </div>

        <p className="mt-3 font-heading text-lg font-bold text-black sm:text-xl">{data.dateRange}</p>
        <p className="mt-0.5 text-sm font-medium text-[#575757]">{data.timeRange}</p>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs font-medium text-[#575757] sm:text-sm">
          <span className="inline-flex items-center gap-1.5">
            <Globe className="size-3.5 shrink-0 text-[#323232]" strokeWidth={2} />
            {data.modeLabel}
          </span>
          <span className="size-1 rounded-full bg-[#C3C3C3]" aria-hidden />
          <span>{data.batchTypeLabel}</span>
        </div>

        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#575757] sm:text-sm">
          <User className="size-3.5 shrink-0 text-[#323232]" strokeWidth={2} />
          {data.instructorName}
        </p>

        <div className="mt-4 border-t border-black/10 pt-4">
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <p className="font-heading text-[22px] leading-none font-bold text-black sm:text-2xl">
                  <span className="text-lg sm:text-xl">₹</span>
                  {data.price.toLocaleString("en-IN")}
                </p>
                {data.earlyBirdActive && data.price < data.originalPrice ? (
                  <p className="text-sm font-semibold text-[#575757] line-through sm:text-base">
                    ₹{data.originalPrice.toLocaleString("en-IN")}
                  </p>
                ) : null}
              </div>
              <p className="mt-1.5 text-xs font-medium text-[#575757]">{data.emiLabel}</p>
            </div>

            <div className="inline-flex h-9 shrink-0 items-center overflow-hidden rounded-lg border border-black/80 bg-white">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                className="flex h-full cursor-pointer items-center border-r border-black/80 px-2.5 text-black transition hover:bg-gray-50"
              >
                <Minus className="size-3.5" strokeWidth={2.4} />
              </button>
              <span className="min-w-8 px-1 text-center font-heading text-base font-bold text-black tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((prev) => prev + 1)}
                className="flex h-full cursor-pointer items-center border-l border-black/80 px-2.5 text-black transition hover:bg-gray-50"
              >
                <Plus className="size-3.5" strokeWidth={2.4} />
              </button>
            </div>
          </div>

          {data.earlyBirdActive &&
          typeof data.earlyBirdMaxUsers === "number" &&
          data.earlyBirdMaxUsers > 0 ? (
            <div className="mt-3.5 text-center text-xs font-semibold text-[#001533] leading-relaxed">
              <span className="inline-flex items-center justify-center gap-1.5">
                <span className="text-amber-500 font-normal">🔥</span>
                <span>Only</span>
                <span className="inline-flex items-center justify-center rounded-md bg-amber-100 text-amber-950 border border-amber-300/90 px-1.5 py-0.5 font-heading text-xs font-extrabold shadow-2xs">
                  {data.earlyBirdMaxUsers} {data.earlyBirdMaxUsers === 1 ? "seat" : "seats"}
                </span>
                <span>left</span>
              </span>
              <span className="hidden sm:inline"><br /></span>
              <span className="inline sm:hidden"> </span>
              <span>at Early Bird price</span>
            </div>
          ) : null}

          <button
            type="button"
            onClick={enroll}
            className={`mt-3 inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-xl text-[15px] font-bold ${ORANGE_GRADIENT}`}
          >
            {data.enrollLabel}
          </button>

          <button
            type="button"
            onClick={scrollToBatches}
            className="mt-2.5 flex w-full cursor-pointer items-center justify-center gap-0.5 text-sm font-medium text-[#5995e7] transition hover:underline"
          >
            {data.viewDatesLabel}
            <ChevronRight className="size-3.5" strokeWidth={2.4} />
          </button>
        </div>
      </aside>
    </>
  );
}
