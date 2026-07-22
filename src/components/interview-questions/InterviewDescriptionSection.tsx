"use client";

import { useState } from "react";
import { ChevronsDown } from "lucide-react";

export type InterviewDescriptionData = {
  heading: string;
  subheading: string;
  preview: string;
  more: string;
};

export default function InterviewDescriptionSection({
  data,
}: {
  data: InterviewDescriptionData;
}) {
  const [open, setOpen] = useState(false);

  return (
    <section className="bg-[#F8F9FB] py-10 sm:py-12 lg:py-14">
      <div className="container">
        <h2 className="font-heading text-2xl font-bold tracking-tight text-[#0B1B33] sm:text-3xl lg:text-[34px]">
          {data.heading}
        </h2>
        <h3 className="mt-3 font-heading text-lg font-bold tracking-tight text-[#0B1B33] sm:text-xl">
          {data.subheading}
        </h3>

        <p className="mt-4 max-w-4xl text-base leading-7 text-[#64748B] sm:text-[17px] sm:leading-8">
          {data.preview}
        </p>

        <div
          className={`grid transition-[grid-template-rows] duration-300 ease-out ${
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
        >
          <div className="min-h-0 overflow-hidden">
            <p
              className={`mt-4 max-w-4xl text-base leading-7 text-[#64748B] transition-opacity duration-300 sm:text-[17px] sm:leading-8 ${
                open ? "opacity-100" : "opacity-0"
              }`}
            >
              {data.more}
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#0B1B33] underline underline-offset-4 transition hover:text-primary-700"
          >
            {open ? "Read less" : "Read more"}
            <ChevronsDown
              className={`size-4 transition-transform duration-300 ${
                open ? "rotate-180" : ""
              }`}
              strokeWidth={2.25}
            />
          </button>
        </div>
      </div>
    </section>
  );
}
