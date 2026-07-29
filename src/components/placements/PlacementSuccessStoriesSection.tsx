"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PlacementStory } from "@/types/placements";

/** Card chrome aligned with home testimonials — stable height, no layout thrash. */
const CARD =
  "flex h-full min-h-[220px] flex-col justify-between rounded-[24px] border border-[#E8EEF5] bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.06)] sm:min-h-[240px] sm:rounded-[28px] sm:p-6";

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 39"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <path
        d="M34.0819 33.2306H28.1552V24.1808C28.1552 22.0228 28.1157 19.2448 25.0726 19.2448C21.9858 19.2448 21.5135 21.596 21.5135 24.0237V33.23H15.5867V14.62H21.2764V17.1632H21.3561C21.9255 16.214 22.7483 15.4331 23.7368 14.9037C24.7254 14.3743 25.8427 14.1163 26.9698 14.1571C32.9768 14.1571 34.0844 18.0096 34.0844 23.0215L34.0819 33.2306ZM8.89938 12.0761C8.21913 12.0762 7.55412 11.8796 6.98845 11.5113C6.42278 11.1429 5.98188 10.6192 5.72145 10.0065C5.46102 9.39375 5.39277 8.71948 5.52536 8.06895C5.65795 7.41841 5.98542 6.82082 6.46633 6.35174C6.94725 5.88266 7.56003 5.56316 8.22718 5.43365C8.89433 5.30414 9.58587 5.37043 10.2144 5.62413C10.8429 5.87784 11.3801 6.30757 11.7581 6.85899C12.1362 7.4104 12.338 8.05873 12.3381 8.72199C12.3382 9.16238 12.2493 9.59847 12.0765 10.0054C11.9038 10.4123 11.6505 10.782 11.3312 11.0934C11.0119 11.4049 10.6328 11.652 10.2155 11.8206C9.79826 11.9892 9.35104 12.076 8.89938 12.0761ZM11.8627 33.2306H5.92983V14.62H11.8627V33.2306ZM37.0366 0.00265713H2.95165C2.17802 -0.00585534 1.43253 0.285453 0.879067 0.812569C0.325604 1.33968 0.00944177 2.05948 0 2.81379V36.1856C0.00911862 36.9403 0.325095 37.6606 0.878539 38.1883C1.43198 38.7159 2.17763 39.0078 2.95165 38.9998H37.0366C37.8122 39.0093 38.5599 38.7182 39.1155 38.1906C39.6712 37.6629 39.9893 36.9418 40 36.1856V2.81138C39.9889 2.05558 39.6706 1.33496 39.115 0.807859C38.5593 0.280756 37.8118 -0.00971982 37.0366 0.000248335"
        fill="#0A66C2"
      />
    </svg>
  );
}

/**
 * Success stories carousel — testimonials on the placements page (not separate routes).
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
    <section id="success-stories" className="bg-white py-12 sm:py-14 lg:py-16">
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
          className="-mx-1 mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto px-1 py-2 scrollbar-none sm:mt-10 sm:gap-6"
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
  const initials = story.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  const linkedin = story.linkedinHref?.trim() || "https://www.linkedin.com/";
  const meta = [story.role, story.company].filter(Boolean).join(" · ");

  return (
    <article className={CARD}>
      <div className="min-h-0 flex-1">
        {(story.transitionLabel || story.packageLabel) && (
          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            {story.transitionLabel ? (
              <span className="inline-flex max-w-full truncate rounded-md bg-[#EEF5FF] px-2 py-0.5 text-[10px] font-bold tracking-wide text-primary-700 uppercase">
                {story.transitionLabel}
              </span>
            ) : null}
            {story.packageLabel ? (
              <span className="inline-flex max-w-full truncate rounded-md bg-[#FFF4EF] px-2 py-0.5 text-[10px] font-bold tracking-wide text-secondary-700 uppercase">
                {story.packageLabel}
              </span>
            ) : null}
          </div>
        )}
        <p className="line-clamp-4 text-sm leading-relaxed text-[#484555] sm:text-[15px]">
          {story.quote}
        </p>
      </div>

      <div className="mt-4 flex items-center gap-3 border-t border-[#F1F5F9] pt-4">
        <div className="relative size-11 shrink-0 overflow-hidden rounded-full bg-[#EEF5FF] sm:size-12">
          {story.avatar ? (
            <Image
              src={story.avatar}
              alt={story.name}
              fill
              sizes="48px"
              className="object-cover"
            />
          ) : (
            <span className="flex size-full items-center justify-center text-xs font-bold text-primary-700">
              {initials || "?"}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold tracking-wide text-[#181445]">{story.name}</p>
          {meta ? <p className="truncate text-xs font-medium text-[#797586]">{meta}</p> : null}
        </div>
        <a
          href={linkedin}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${story.name} on LinkedIn`}
          className="inline-flex size-8 shrink-0 items-center justify-center transition-opacity hover:opacity-80 sm:size-9"
        >
          <LinkedInIcon className="size-7 sm:size-8" />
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
