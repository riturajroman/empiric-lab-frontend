"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Globe, Minus, Plus, Sun, User } from "lucide-react";
import type { CourseBatchSummaryData } from "@/types/courses";
import AuthModal from "@/components/auth/AuthModal";
import { useOptionalSiteAuth } from "@/contexts/SiteAuthContext";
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
  const siteAuth = useOptionalSiteAuth();
  const [quantity, setQuantity] = useState(1);
  const [authOpen, setAuthOpen] = useState(false);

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
    if (!siteAuth?.user) {
      setAuthOpen(true);
      return;
    }
    router.push("/checkout");
  }

  return (
    <>
      <aside
        className="overflow-hidden rounded-[23px] p-5 sm:p-6"
        style={{
          backgroundImage: "linear-gradient(180deg, #FFFFFF 11.54%, #C2DCFF 100%)",
        }}
      >
        <h3 className="font-heading text-lg font-bold tracking-tight text-[#001533] sm:text-xl">
          {data.title}
        </h3>

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-700 px-3.5 py-1.5 text-sm font-bold text-white">
            <Sun className="size-4" strokeWidth={2.4} />
            {data.timingBadge}
          </span>
          <span className="rounded-full bg-[#5995e7] px-3.5 py-1.5 text-sm font-bold text-white">
            {data.discountBadge}
          </span>
        </div>

        <p className="mt-5 font-heading text-2xl font-bold text-black">{data.dateRange}</p>
        <p className="mt-1.5 text-base font-medium text-[#575757]">{data.timeRange}</p>

        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-sm font-medium text-[#575757]">
          <span className="inline-flex items-center gap-2">
            <Globe className="size-4 shrink-0 text-[#323232]" strokeWidth={2} />
            {data.modeLabel}
          </span>
          <span className="size-1.5 rounded-full bg-[#C3C3C3]" aria-hidden />
          <span>{data.batchTypeLabel}</span>
        </div>

        <p className="mt-2.5 flex items-center gap-2 text-sm font-medium text-[#575757]">
          <User className="size-4 shrink-0 text-[#323232]" strokeWidth={2} />
          {data.instructorName}
        </p>

        <div className="mt-5 border-t border-black/10 pt-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
            <div className="min-w-0">
              <p className="flex items-center gap-0.5 font-heading text-[28px] leading-none font-bold text-black sm:text-[32px]">
                <span className="text-2xl sm:text-[28px]">₹</span>
                {data.price.toLocaleString("en-IN")}
              </p>
              <p className="mt-2 flex items-center gap-0.5 text-xl font-bold text-[#575757] line-through sm:text-2xl">
                <span className="text-lg sm:text-xl">₹</span>
                {data.originalPrice.toLocaleString("en-IN")}
              </p>
              <p className="mt-3 text-sm font-medium text-[#575757]">{data.emiLabel}</p>
            </div>

            <div className="inline-flex h-12 w-full max-w-54 items-center overflow-hidden rounded-[9px] border border-black bg-white sm:h-14.75 sm:w-38.25 sm:max-w-none sm:shrink-0">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                className="flex h-full cursor-pointer items-center border-r border-black px-4 text-black transition hover:bg-gray-50 sm:px-3.5"
              >
                <Minus className="size-5" strokeWidth={2.4} />
              </button>
              <span className="flex-1 text-center font-heading text-[28px] font-bold text-black sm:text-[32px]">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((prev) => prev + 1)}
                className="flex h-full cursor-pointer items-center border-l border-black px-4 text-black transition hover:bg-gray-50 sm:px-3.5"
              >
                <Plus className="size-5" strokeWidth={2.4} />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={enroll}
            className={`mt-5 inline-flex h-13.5 w-full cursor-pointer items-center justify-center rounded-xl text-lg font-bold ${ORANGE_GRADIENT}`}
          >
            {data.enrollLabel}
          </button>

          <button
            type="button"
            onClick={scrollToBatches}
            className="mt-4 flex w-full cursor-pointer items-center justify-center gap-1 text-base font-normal text-[#5995e7] transition hover:underline"
          >
            {data.viewDatesLabel}
            <ChevronRight className="size-4" strokeWidth={2.4} />
          </button>
        </div>
      </aside>

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={(user) => {
          siteAuth?.setUser(user);
          setAuthOpen(false);
          router.push("/checkout");
        }}
      />
    </>
  );
}
