"use client";

import Image from "next/image";
import { useState } from "react";
import type { CorporateFaqItem } from "@/types/corporate";

export default function CorporateFaqAccordion({
  heading,
  headingAccent,
  faqs,
}: {
  heading: string;
  headingAccent: string;
  faqs: CorporateFaqItem[];
}) {
  const [openId, setOpenId] = useState<string>(() => faqs[0]?.id ?? "");

  return (
    <div className="w-full">
      <h3 className="font-heading text-[28px] font-bold text-[#1C1B1B] sm:text-[32px]">
        {heading} <span className="text-[#00438E]">{headingAccent}</span>
      </h3>

      <div className="mt-6 flex flex-col gap-4 sm:mt-8">
        {faqs.map((faq) => {
          const isOpen = openId === faq.id;
          return (
            <div
              key={faq.id}
              className="overflow-hidden rounded-2xl border border-[rgba(194,198,212,0.4)] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? "" : faq.id)}
                className="flex w-full cursor-pointer items-center justify-between gap-4 p-5 text-left sm:p-6"
              >
                <span className="flex min-w-0 flex-1 items-center gap-4 sm:gap-6">
                  <span className="inline-flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg">
                    <Image
                      src={faq.icon}
                      alt=""
                      width={36}
                      height={36}
                      className="size-9 shrink-0 object-contain"
                    />
                  </span>
                  <span className="block text-sm font-semibold text-[#1C1B1B] sm:text-base sm:leading-6">
                    {faq.question}
                  </span>
                </span>
                <Image
                  src="/images/corporate/faq/chevron-down.svg"
                  alt=""
                  width={12}
                  height={8}
                  className={`mt-0.5 h-auto w-3 shrink-0 object-contain transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isOpen ? "rotate-180" : "rotate-0"
                  }`}
                />
              </button>

              <div
                className={`grid transition-[grid-template-rows] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                  isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                }`}
              >
                <div className="min-h-0 overflow-hidden">
                  <p
                    className={`px-5 pb-5 text-sm leading-6 font-normal text-[#1C1B1B]/90 transition-opacity duration-300 sm:px-6 sm:pb-6 sm:pl-21 sm:text-base ${
                      isOpen ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    {faq.answer}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
