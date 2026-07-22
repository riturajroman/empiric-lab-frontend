"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PlacementStory } from "@/types/placements";

/**
 * Success stories carousel — Resources section chrome + arrow carousel.
 * Cards match home Students Testimonials card UI, with placement extras.
 */
export default function PlacementSuccessStoriesSection({
  eyebrow = "Success Stories",
  heading,
  description,
  stories,
}: {
  eyebrow?: string;
  heading: string;
  description: string;
  stories: PlacementStory[];
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const updateArrows = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft < max - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    updateArrows();
    el.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    return () => {
      el.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
    };
  }, [updateArrows, stories.length]);

  if (stories.length === 0) return null;

  const scrollByPage = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.querySelector<HTMLElement>("[data-story-card]");
    const gap = 24;
    const step = firstCard ? firstCard.offsetWidth + gap : el.clientWidth * 0.9;
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  return (
    <section className="bg-white py-12 sm:py-14 lg:py-16">
      <div className="container">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.16em] text-primary-700 uppercase sm:text-[13px]">
              {eyebrow}
            </p>
            <h2 className="mt-2 font-heading text-[26px] leading-tight font-bold tracking-tight text-[#0B1B33] sm:text-3xl">
              {heading}
            </h2>
            <p className="mt-2 text-sm text-[#64748B] sm:text-base">{description}</p>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <NavArrow
              label="Previous stories"
              disabled={!canPrev}
              onClick={() => scrollByPage(-1)}
              direction="prev"
            />
            <NavArrow
              label="Next stories"
              disabled={!canNext}
              onClick={() => scrollByPage(1)}
              direction="next"
            />
          </div>
        </div>

        <div
          ref={trackRef}
          className="-mx-1 mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto px-1 py-4 scrollbar-none sm:mt-10 sm:gap-6"
        >
          {stories.map((story) => (
            <div
              key={story.id}
              data-story-card
              className="w-[min(100%,300px)] shrink-0 snap-start sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]"
            >
              <PlacementStoryCard story={story} />
            </div>
          ))}
        </div>

        <div className="mt-4 flex justify-center gap-2 sm:hidden">
          <NavArrow
            label="Previous stories"
            disabled={!canPrev}
            onClick={() => scrollByPage(-1)}
            direction="prev"
          />
          <NavArrow
            label="Next stories"
            disabled={!canNext}
            onClick={() => scrollByPage(1)}
            direction="next"
          />
        </div>
      </div>
    </section>
  );
}

function PlacementStoryCard({ story }: { story: PlacementStory }) {
  return (
    <article className="flex h-full min-h-60 flex-col justify-between rounded-3xl border border-[#E8EEF5] bg-white p-5 transition duration-300 hover:-translate-y-0.5 hover:border-[#D7E4F4] sm:min-h-65 sm:rounded-3xl sm:p-6">
      <div className="min-h-0 flex-1">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#EEF5FF] px-2.5 py-1 text-[10px] font-bold tracking-wide text-primary-700 uppercase">
            {story.transitionLabel}
          </span>
          <span className="rounded-full bg-[#FFF4EF] px-2.5 py-1 text-[10px] font-bold tracking-wide text-secondary-700 uppercase">
            {story.packageLabel}
          </span>
        </div>
        <p className="line-clamp-4 text-sm leading-relaxed text-[#484555] sm:text-[15px]">
          {story.quote}
        </p>
      </div>

      <div className="flex items-center justify-between gap-3 pt-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative size-11 shrink-0 overflow-hidden rounded-full sm:size-12">
            <Image
              src={story.avatar}
              alt={story.name}
              fill
              sizes="48px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-wide text-[#181445]">
              {story.name}
            </p>
            <p className="truncate text-xs font-medium text-[#797586]">
              {story.role} · {story.company}
            </p>
          </div>
        </div>

        <a
          href={story.linkedinHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${story.name} on LinkedIn`}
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
      </div>
    </article>
  );
}

function NavArrow({
  label,
  disabled,
  onClick,
  direction,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  direction: "prev" | "next";
}) {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-[#D7E4F4] bg-white text-[#0B1B33] shadow-[0_6px_16px_rgba(15,23,42,0.06)] transition hover:border-primary-700/35 hover:bg-[#F4F8FD] hover:text-primary-700 disabled:cursor-not-allowed disabled:opacity-35"
    >
      <Icon className="size-5" strokeWidth={2.25} />
    </button>
  );
}
