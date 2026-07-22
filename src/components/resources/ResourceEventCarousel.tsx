"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  MapPin,
} from "lucide-react";
import type { ResourceEventItem } from "@/types/resources-shared";

/**
 * Horizontal event carousel used by meetups and other resource listings.
 */
export default function ResourceEventCarousel({
  eyebrow,
  heading,
  subtext,
  events,
}: {
  eyebrow: string;
  heading: string;
  subtext: string;
  events: ResourceEventItem[];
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
  }, [updateArrows, events.length]);

  if (events.length === 0) return null;

  const scrollByPage = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.querySelector<HTMLElement>("[data-resource-event]");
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
            <h2 className="mt-2 font-heading text-[26px] leading-tight font-bold tracking-tight text-[#0B1B33] sm:text-3xl lg:text-[36px]">
              {heading}
            </h2>
            <p className="mt-2 text-sm text-[#64748B] sm:text-base">{subtext}</p>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <NavArrow
              label="Previous"
              disabled={!canPrev}
              onClick={() => scrollByPage(-1)}
              direction="prev"
            />
            <NavArrow
              label="Next"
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
          {events.map((event) => (
            <div
              key={event.id}
              data-resource-event
              className="w-[min(100%,300px)] shrink-0 snap-start sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]"
            >
              <EventCard event={event} />
            </div>
          ))}
        </div>

        <div className="mt-4 flex justify-center gap-2 sm:hidden">
          <NavArrow
            label="Previous"
            disabled={!canPrev}
            onClick={() => scrollByPage(-1)}
            direction="prev"
          />
          <NavArrow
            label="Next"
            disabled={!canNext}
            onClick={() => scrollByPage(1)}
            direction="next"
          />
        </div>
      </div>
    </section>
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

function EventCard({ event }: { event: ResourceEventItem }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white transition duration-300 hover:-translate-y-0.5 hover:border-[#D7E4F4]">
      <div className="relative aspect-16/10 overflow-hidden">
        <Image
          src={event.image}
          alt=""
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 90vw"
          className="object-cover transition duration-500 group-hover:scale-[1.04]"
        />
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(4,11,22,0.08) 0%, rgba(0,67,142,0.4) 100%)",
          }}
        />
        {event.isFree && (
          <span className="absolute top-3 left-3 rounded-md bg-[#16A34A] px-2.5 py-1 text-[11px] font-bold tracking-wide text-white uppercase">
            Free
          </span>
        )}
        <span className="absolute right-3 bottom-3 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11px] font-bold tracking-widest text-white uppercase backdrop-blur-sm">
          {event.topic}
        </span>
      </div>

      <div className="flex flex-1 flex-col px-5 pt-5 pb-5">
        <h3 className="font-heading text-base leading-snug font-bold tracking-tight text-[#0B1B33] sm:text-[17px]">
          {event.title}
        </h3>
        <ul className="mt-3.5 space-y-2 text-sm text-[#475569]">
          <li className="flex items-center gap-2">
            <CalendarDays className="size-4 shrink-0 text-primary-700" strokeWidth={2.1} />
            {event.dateLabel}
          </li>
          <li className="flex items-center gap-2">
            <Clock3 className="size-4 shrink-0 text-secondary-700" strokeWidth={2.1} />
            <span>
              {event.timeLabel}
              {event.durationLabel ? (
                <span className="text-[#94A3B8]"> · {event.durationLabel}</span>
              ) : null}
            </span>
          </li>
          <li className="flex items-center gap-2">
            <MapPin className="size-4 shrink-0 text-[#64748B]" strokeWidth={2.1} />
            <span>
              {event.locationLabel}
              <span className="text-[#94A3B8]"> · {event.mode}</span>
            </span>
          </li>
        </ul>

        <div className="mt-auto pt-5">
          <Link
            href={event.href}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#D7E4F4] bg-[#F4F8FD] text-sm font-bold text-primary-700 transition hover:border-primary-700/30 hover:bg-[#EEF5FF]"
          >
            View Details
            <ArrowRight className="size-4" strokeWidth={2.5} />
          </Link>
        </div>
      </div>
    </article>
  );
}
