"use client";

import Image from "next/image";
import { useState } from "react";
import type { Testimonial } from "@/types/home";
import TestimonialsModal from "./TestimonialsModal";

const CARD =
  "group/card relative flex h-[200px] shrink-0 flex-col justify-between rounded-[24px] bg-white p-5 shadow-[0px_4px_7.5px_rgba(124,93,250,0.08)] transition-all duration-300 hover:scale-[1.02] hover:shadow-[0px_10px_25px_rgba(29,89,171,0.14)] cursor-pointer sm:h-[220px] sm:rounded-[28px] sm:p-6";

const GAP = "gap-5";

function TestimonialCard({
  testimonial,
  onOpen,
}: {
  testimonial: Testimonial;
  onOpen: (id: string) => void;
}) {
  return (
    <article
      onClick={() => onOpen(testimonial.id)}
      className={CARD}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(testimonial.id);
        }
      }}
      aria-label={`Read full review from ${testimonial.name}`}
    >
      <p className="line-clamp-4 text-sm leading-relaxed text-[#484555] sm:text-[15px]">
        {testimonial.quote}
      </p>

      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative size-11 shrink-0 overflow-hidden rounded-full bg-slate-200 sm:size-12">
            {testimonial.avatar ? (
              <Image
                src={testimonial.avatar}
                alt={testimonial.name}
                fill
                sizes="48px"
                className="object-cover"
              />
            ) : null}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-wide text-[#181445]">
              {testimonial.name}
            </p>
            <p className="text-xs font-medium text-[#797586]">{testimonial.role}</p>
          </div>
        </div>

        {testimonial.linkedinHref && testimonial.linkedinHref !== "#" ? (
          <a
            href={testimonial.linkedinHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            aria-label={`${testimonial.name} on LinkedIn`}
            className="relative size-8 shrink-0 transition-opacity hover:opacity-80 sm:size-9"
          >
            <Image
              src="/images/testimonials/icon-linkedin.svg"
              alt=""
              fill
              sizes="36px"
              className="object-contain"
            />
          </a>
        ) : null}
      </div>
    </article>
  );
}

function MarqueeColumn({
  items,
  direction,
  onOpen,
}: {
  items: Testimonial[];
  direction: "up" | "down";
  onOpen: (id: string) => void;
}) {
  const track = [...items, ...items];
  const animation =
    direction === "up" ? "animate-testimonial-up" : "animate-testimonial-down";

  return (
    <div className="group/col h-full overflow-hidden">
      <div
        className={`flex flex-col ${GAP} ${animation} group-hover/col:[animation-play-state:paused] motion-reduce:animate-none`}
      >
        {track.map((testimonial, index) => (
          <TestimonialCard
            key={`${testimonial.id}-${direction}-${index}`}
            testimonial={testimonial}
            onOpen={onOpen}
          />
        ))}
      </div>
    </div>
  );
}

export default function TestimonialsInteractiveMarquee({
  testimonials,
}: {
  testimonials: Testimonial[];
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const leftColumn = testimonials.filter((_, i) => i % 2 === 0);
  const rightColumn = testimonials.filter((_, i) => i % 2 === 1);

  return (
    <>
      {/* Desktop & Tablet: 2 Columns */}
      <div className="relative hidden h-115 overflow-hidden sm:block lg:h-125">
        <div className="grid h-full grid-cols-2 gap-4 sm:gap-5 lg:gap-6">
          <div className="h-full overflow-hidden">
            <MarqueeColumn
              items={leftColumn}
              direction="up"
              onOpen={(id) => setSelectedId(id)}
            />
          </div>
          <MarqueeColumn
            items={rightColumn}
            direction="down"
            onOpen={(id) => setSelectedId(id)}
          />
        </div>
      </div>

      {/* Mobile: 1 Column */}
      <div className="h-105 overflow-hidden sm:hidden">
        <MarqueeColumn
          items={testimonials}
          direction="up"
          onOpen={(id) => setSelectedId(id)}
        />
      </div>

      {/* Modal Dialog */}
      {selectedId ? (
        <TestimonialsModal
          testimonials={testimonials}
          initialTestimonialId={selectedId}
          onClose={() => setSelectedId(null)}
        />
      ) : null}
    </>
  );
}
