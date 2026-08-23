"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  Clock,
  Minus,
  Monitor,
  Plus,
  Sun,
  User,
} from "lucide-react";
import type { CourseBatchesData } from "@/types/courses";
import DownloadCurriculumButton from "@/components/shared/DownloadCurriculumButton";
import { saveCheckoutCart } from "@/lib/checkout-cart";
import { ORANGE_GRADIENT, SECTION_LABEL_NEUTRAL } from "./courseBodyStyles";

const INITIAL_VISIBLE = 3;
const SCROLL_OFFSET = 100;

type CourseBatchesBlockProps = {
  data: CourseBatchesData;
  courseTitle: string;
  courseId?: string;
  courseSlug?: string;
  categorySlug?: string;
  pdfs?: import("@/types/courses").CoursePdfFile[];
};

export default function CourseBatchesBlock({
  data,
  courseTitle,
  courseId,
  courseSlug = "",
  categorySlug = "",
  pdfs = [],
}: CourseBatchesBlockProps) {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedId, setSelectedId] = useState(data.batches[0]?.id ?? "");
  const [expanded, setExpanded] = useState(false);
  const [quantities, setQuantities] = useState<Record<string, number>>(() =>
    Object.fromEntries(data.batches.map((batch) => [batch.id, 1])),
  );

  const visibleBatches = useMemo(() => {
    if (expanded || data.batches.length <= INITIAL_VISIBLE) return data.batches;
    return data.batches.slice(0, INITIAL_VISIBLE);
  }, [data.batches, expanded]);

  const hasMore = data.batches.length > INITIAL_VISIBLE;

  function handleToggleExpand() {
    if (expanded) {
      const el = sectionRef.current;
      const targetTop = el
        ? el.getBoundingClientRect().top + window.scrollY - SCROLL_OFFSET
        : null;

      setExpanded(false);

      if (targetTop !== null && window.scrollY > targetTop) {
        requestAnimationFrame(() => {
          window.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
        });
      }
      return;
    }
    setExpanded(true);
  }

  function setQuantity(batchId: string, value: number) {
    setQuantities((prev) => ({ ...prev, [batchId]: Math.max(1, value) }));
  }

  function enroll(batchId: string) {
    const batch = data.batches.find((b) => b.id === batchId);
    if (!batch || !courseId) return;
    saveCheckoutCart({
      courseId,
      courseSlug,
      categorySlug,
      batchId: batch.id,
      quantity: quantities[batch.id] ?? 1,
      unitPrice: batch.price,
      originalPrice: batch.originalPrice,
      title: courseTitle,
      batchLabel: batch.dateRange,
    });
    router.push("/checkout");
  }

  return (
    <section ref={sectionRef} id="batches" className="scroll-mt-24.5">
      <span className={SECTION_LABEL_NEUTRAL}>{data.badge}</span>
      <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-black sm:text-[28px] lg:text-[32px]">
        {data.title}
      </h2>

      <div className="mt-6 flex flex-col gap-5">
        {visibleBatches.map((batch) => {
          const isSelected = selectedId === batch.id;
          const quantity = quantities[batch.id] ?? 1;

          return (
            <article
              key={batch.id}
              className={`relative overflow-hidden rounded-3xl border bg-white p-5 shadow-[-1px_4px_4px_rgba(0,0,0,0.12)] transition sm:p-6 ${
                isSelected ? "border-primary-700/40" : "border-black/8"
              }`}
              onClick={() => setSelectedId(batch.id)}
            >
              <div className="relative z-10 flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-700 px-3.5 py-1.5 text-sm font-bold text-white">
                  <Sun className="size-4" strokeWidth={2.4} />
                  {batch.timingBadge}
                </span>
                {batch.discountBadge ? (
                  <span className="rounded-full bg-[#5995e7] px-3.5 py-1.5 text-sm font-bold text-white">
                    {batch.discountBadge}
                  </span>
                ) : null}
              </div>

              <div className="relative z-10 mt-5 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-6 xl:gap-8">
                <div className="min-w-0 shrink lg:max-w-[46%]">
                  <p className="font-heading text-2xl font-bold text-black">
                    {batch.dateRange}
                  </p>

                  <ul className="mt-4 flex flex-col gap-2.5">
                    <li className="flex items-center gap-2.5 text-sm font-bold text-black">
                      <User
                        className="size-4 shrink-0 text-secondary-700"
                        strokeWidth={2.2}
                      />
                      {batch.trainerName}
                    </li>
                    <li className="flex items-center gap-2.5 text-sm font-bold whitespace-nowrap text-black">
                      <Monitor
                        className="size-4 shrink-0 text-secondary-700"
                        strokeWidth={2.2}
                      />
                      <span>
                        {batch.modeLabel} - {batch.batchTypeLabel}
                      </span>
                    </li>
                    <li className="flex items-center gap-2.5 text-sm font-bold text-black">
                      <Clock
                        className="size-4 shrink-0 text-secondary-700"
                        strokeWidth={2.2}
                      />
                      {batch.timeRange}
                    </li>
                    <li>
                      <DownloadCurriculumButton
                        label={batch.downloadLabel}
                        courseTitle={courseTitle}
                        courseId={courseId}
                        pdfs={pdfs}
                        className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-primary-700 underline-offset-2 hover:underline"
                      />
                    </li>
                  </ul>
                </div>

                <div className="shrink-0">
                  <p className="font-heading text-[28px] leading-none font-bold text-black sm:text-[32px]">
                    ₹ {batch.price.toLocaleString("en-IN")}
                  </p>
                  {batch.earlyBirdActive && batch.price < batch.originalPrice ? (
                    <p className="mt-1.5 text-base font-bold text-[#575757] line-through">
                      ₹ {batch.originalPrice.toLocaleString("en-IN")}
                    </p>
                  ) : null}
                  <p className="mt-2 text-sm font-medium text-[#575757]">
                    {batch.emiLabel}
                  </p>

                  <div className="mt-4 inline-flex h-8.5 items-center overflow-hidden rounded-lg border border-black bg-white sm:h-9">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={(e) => {
                        e.stopPropagation();
                        setQuantity(batch.id, quantity - 1);
                      }}
                      className="flex h-full cursor-pointer items-center border-r border-black px-2.5 text-black transition hover:bg-gray-50"
                    >
                      <Minus className="size-4" strokeWidth={2.4} />
                    </button>
                    <span className="min-w-10 text-center font-heading text-lg font-bold text-black">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={(e) => {
                        e.stopPropagation();
                        setQuantity(batch.id, quantity + 1);
                      }}
                      className="flex h-full cursor-pointer items-center border-l border-black px-2.5 text-black transition hover:bg-gray-50"
                    >
                      <Plus className="size-4" strokeWidth={2.4} />
                    </button>
                  </div>
                </div>

                <div className="shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      enroll(batch.id);
                    }}
                    className={`relative z-10 inline-flex w-full cursor-pointer items-center justify-center rounded-xl px-6 py-3 text-sm font-bold sm:w-auto sm:min-w-36 sm:px-7 sm:py-3.5 sm:text-base ${ORANGE_GRADIENT}`}
                  >
                    {batch.enrollLabel}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {hasMore ? (
        <div className="mt-6 flex justify-center sm:mt-7">
          <button
            type="button"
            onClick={handleToggleExpand}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-primary-700/20 bg-primary-700/5 px-4.5 py-2 text-sm font-semibold text-primary-700 transition hover:border-primary-700/35 hover:bg-primary-700/10"
          >
            {expanded
              ? "View less"
              : `View more (${data.batches.length - INITIAL_VISIBLE} more)`}
            <ChevronDown
              className={`size-4 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
              strokeWidth={2.4}
            />
          </button>
        </div>
      ) : null}
    </section>
  );
}
