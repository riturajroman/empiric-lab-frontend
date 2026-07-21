"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Download, Globe, Info, Minus, Plus, Sun, User } from "lucide-react";
import type { CourseBatchesData } from "@/types/courses";
import { ORANGE_GRADIENT, SECTION_LABEL_NEUTRAL } from "./courseBodyStyles";

type CourseBatchesBlockProps = {
  data: CourseBatchesData;
  quantity: number;
  onQuantityChange: (value: number) => void;
};

export default function CourseBatchesBlock({
  data,
  quantity,
  onQuantityChange,
}: CourseBatchesBlockProps) {
  const [selectedId, setSelectedId] = useState(data.batches[0]?.id ?? "");

  return (
    <section id="batches" className="scroll-mt-24.5">
      <span className={SECTION_LABEL_NEUTRAL}>{data.badge}</span>
      <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-black uppercase sm:text-[28px] lg:text-[32px]">
        {data.title}
      </h2>

      <div className="mt-6 flex flex-col gap-5">
        {data.batches.map((batch) => {
          const isSelected = selectedId === batch.id;
          return (
            <article
              key={batch.id}
              className={`relative overflow-hidden rounded-3xl border bg-white p-5 shadow-[-1px_4px_4px_rgba(0,0,0,0.12)] transition sm:p-6 ${
                isSelected ? "border-primary-700/40" : "border-black/8"
              }`}
              onClick={() => setSelectedId(batch.id)}
            >
              {/* Star/diamond watermark behind Enroll — processed from bg2.png */}
              <Image
                aria-hidden
                src="/images/course-detail/bg-new.svg"
                alt=""
                width={480}
                height={565}
                unoptimized
                className="pointer-events-none absolute top-1/2 right-[-5%] z-0 h-[115%] w-auto max-w-none -translate-y-1/2 object-contain object-right opacity-70 sm:right-[-4%]"
              />

              <div className="relative z-10 flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-700 px-3.5 py-1.5 text-sm font-bold text-white">
                  <Sun className="size-4" strokeWidth={2.4} />
                  {batch.timingBadge}
                </span>
                <span className="rounded-full bg-[#5995e7] px-3.5 py-1.5 text-sm font-bold text-white">
                  {batch.discountBadge}
                </span>
              </div>

              <div className="relative z-10 mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.95fr_auto] lg:items-center">
                <div>
                  <p className="font-heading text-2xl font-bold text-black">
                    {batch.dateRange}
                  </p>
                  <p className="mt-1.5 text-base font-medium text-[#575757]">{batch.timeRange}</p>

                  <ul className="mt-4 flex flex-col gap-2.5">
                    <li className="flex items-center gap-2 text-sm font-medium text-[#575757]">
                      <Globe className="size-4 shrink-0 text-[#575757]" strokeWidth={2} />
                      {batch.modeLabel}
                    </li>
                    <li className="flex items-center gap-2 text-sm font-medium text-[#575757]">
                      <User className="size-4 shrink-0 text-[#575757]" strokeWidth={2} />
                      {batch.batchTypeLabel}
                    </li>
                    <li>
                      <Link
                        href={batch.downloadHref}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-2 text-sm font-medium text-primary-700 underline-offset-2 hover:underline"
                      >
                        <Download className="size-4 shrink-0" strokeWidth={2.2} />
                        {batch.downloadLabel}
                      </Link>
                    </li>
                  </ul>
                </div>

                <div>
                  <p className="font-heading text-[28px] leading-none font-bold text-black sm:text-[32px]">
                    ₹ {batch.price.toLocaleString("en-IN")}
                  </p>
                  <p className="mt-1.5 text-base font-bold text-[#575757] line-through">
                    ₹ {batch.originalPrice.toLocaleString("en-IN")}
                  </p>
                  <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-[#575757]">
                    {batch.emiLabel}
                    <Info className="size-3.5 shrink-0 text-[#575757]" strokeWidth={2.2} />
                  </p>

                  <div className="mt-4 inline-flex h-8.5 items-center overflow-hidden rounded-lg border border-black bg-white sm:h-9">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuantityChange(Math.max(1, quantity - 1));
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
                        onQuantityChange(quantity + 1);
                      }}
                      className="flex h-full cursor-pointer items-center border-l border-black px-2.5 text-black transition hover:bg-gray-50"
                    >
                      <Plus className="size-4" strokeWidth={2.4} />
                    </button>
                  </div>
                </div>

                <Link
                  href={batch.enrollHref}
                  onClick={(e) => e.stopPropagation()}
                  className={`relative z-10 inline-flex min-w-50 items-center justify-center rounded-xl px-10 py-3.5 text-base font-bold sm:min-w-60 ${ORANGE_GRADIENT}`}
                >
                  {batch.enrollLabel}
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
