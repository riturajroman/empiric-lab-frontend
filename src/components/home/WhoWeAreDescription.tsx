"use client";

import { useState } from "react";
import { ChevronsDown } from "lucide-react";

const PARA =
  "text-base leading-7 text-white/95 sm:text-lg sm:leading-8";

export default function WhoWeAreDescription({
  paragraphs,
}: {
  paragraphs: string[];
}) {
  const [open, setOpen] = useState(false);
  const [first, ...rest] = paragraphs;

  if (!first) return null;

  return (
    <div className="flex flex-col items-start gap-2">
      <p className={PARA}>{first}</p>

      {rest.length > 0 ? (
        <>
          <div
            className={`grid w-full transition-[grid-template-rows] duration-300 ease-out ${
              open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
            }`}
          >
            <div className="min-h-0 overflow-hidden">
              <div
                className={`flex flex-col gap-3 pt-3 transition-opacity duration-300 sm:gap-4 sm:pt-4 ${
                  open ? "opacity-100" : "opacity-0"
                }`}
              >
                {rest.map((paragraph, index) => (
                  <p key={index} className={PARA}>
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-white underline underline-offset-4 transition hover:text-white/85 sm:text-base"
          >
            {open ? "Read less" : "Read more"}
            <ChevronsDown
              className={`size-4 transition-transform duration-300 ${
                open ? "rotate-180" : ""
              }`}
              strokeWidth={2.25}
              aria-hidden
            />
          </button>
        </>
      ) : null}
    </div>
  );
}
