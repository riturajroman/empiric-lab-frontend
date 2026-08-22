"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Star,
  UserRound,
  Users,
  Video,
} from "lucide-react";
import CmsIcon from "@/components/ui/CmsIcon";
import type { MeetupHighlight } from "@/types/meetups";

const MODE_LABEL: Record<MeetupHighlight["mode"], string> = {
  online: "Online",
  offline: "On-site",
  hybrid: "Hybrid",
};

const TONE_COLORS: Record<string, string> = {
  blue: "#1D59AB",
  navy: "#00438E",
  sky: "#3B77C9",
  orange: "#EA4E1A",
  teal: "#0B7A75",
  slate: "#334155",
  green: "#16A34A",
  amber: "#D97706",
  pink: "#DB2777",
};

function accentColor(tone?: string): string {
  const raw = (tone || "blue").trim();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(raw)) return raw;
  return TONE_COLORS[raw] ?? TONE_COLORS.blue;
}

/**
 * Recent meetup highlights — uniform cards in an arrow carousel.
 * Scales cleanly as more highlights are added from the API.
 */
export default function MeetupHighlightsSection({
  eyebrow = "From the Community",
  heading,
  subtext,
  highlights,
}: {
  eyebrow?: string;
  heading: string;
  subtext: string;
  highlights: MeetupHighlight[];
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
  }, [updateArrows, highlights.length]);

  if (highlights.length === 0) return null;

  const scrollByPage = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.querySelector<HTMLElement>("[data-highlight-card]");
    const gap = 24;
    const step = firstCard ? firstCard.offsetWidth + gap : el.clientWidth * 0.9;
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  return (
    <section className="relative overflow-hidden bg-[#F8F9FB] py-12 sm:py-14 lg:py-16">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 50% 40% at 0% 0%, rgba(29,89,171,0.07) 0%, transparent 55%), radial-gradient(ellipse 40% 35% at 100% 100%, rgba(234,78,26,0.05) 0%, transparent 50%)",
        }}
      />

      <div className="container relative">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.16em] text-secondary-700 uppercase sm:text-[13px]">
              {eyebrow}
            </p>
            <h2 className="mt-2 font-heading text-[26px] leading-tight font-bold tracking-tight text-[#0B1B33] sm:text-3xl lg:text-[36px]">
              {heading}
            </h2>
            <p className="mt-2 text-sm text-[#64748B] sm:text-base">{subtext}</p>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <NavArrow
              label="Previous highlights"
              disabled={!canPrev}
              onClick={() => scrollByPage(-1)}
              direction="prev"
            />
            <NavArrow
              label="Next highlights"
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
          {highlights.map((highlight) => (
            <div
              key={highlight.id}
              data-highlight-card
              className="w-[min(100%,320px)] shrink-0 snap-start sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]"
            >
              <HighlightCard highlight={highlight} />
            </div>
          ))}
        </div>

        <div className="mt-4 flex justify-center gap-2 sm:hidden">
          <NavArrow
            label="Previous highlights"
            disabled={!canPrev}
            onClick={() => scrollByPage(-1)}
            direction="prev"
          />
          <NavArrow
            label="Next highlights"
            disabled={!canNext}
            onClick={() => scrollByPage(1)}
            direction="next"
          />
        </div>
      </div>
    </section>
  );
}

function HighlightCard({ highlight }: { highlight: MeetupHighlight }) {
  const accent = accentColor(highlight.tone);
  const icon = highlight.iconKey?.trim() || "lucide:sparkles";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white transition duration-300 hover:-translate-y-1 hover:border-[#D7E4F4]">
      <div className="relative aspect-16/10 overflow-hidden bg-[#D7E4F4]">
        {highlight.image ? (
          <Image
            src={highlight.image}
            alt=""
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 90vw"
            className="object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        ) : null}
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(4,11,22,0.08) 0%, rgba(0,67,142,0.45) 100%)",
          }}
        />

        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
          <span className="rounded-full border border-white/25 bg-white/15 px-2.5 py-1 text-[10px] font-bold tracking-widest text-white uppercase backdrop-blur-sm">
            {highlight.topic}
          </span>
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-primary-700 shadow-sm">
            {MODE_LABEL[highlight.mode]}
          </span>
        </div>

        {highlight.ratingLabel ? (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#0B1B33]/80 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-sm">
            <Star className="size-3 fill-[#FBBF24] text-[#FBBF24]" strokeWidth={0} />
            {highlight.ratingLabel}
          </span>
        ) : null}

        <span
          className="absolute right-3 bottom-3 inline-flex size-10 items-center justify-center rounded-full border border-white/30 bg-white/95 shadow-sm"
          style={{ color: accent }}
        >
          <CmsIcon icon={icon} className="size-5" />
        </span>
      </div>

      <div className="flex flex-1 flex-col px-5 pt-5 pb-5">
        <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs font-medium text-[#64748B]">
          <span className="inline-flex items-center gap-1">
            {highlight.mode === "online" ? (
              <>
                <Video className="size-3.5 text-primary-700" strokeWidth={2.2} />
                Online
              </>
            ) : (
              <>
                <MapPin className="size-3.5 text-primary-700" strokeWidth={2.2} />
                {highlight.city}
              </>
            )}
          </span>
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="size-3.5 text-secondary-700" strokeWidth={2.2} />
            {highlight.dateLabel}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="size-3.5 text-[#64748B]" strokeWidth={2.2} />
            {highlight.attendeesLabel}
          </span>
        </div>

        <h3 className="mt-3 font-heading text-base leading-snug font-bold tracking-tight text-[#0B1B33] sm:text-[17px]">
          {highlight.title}
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#64748B]">
          {highlight.summary}
        </p>

        <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-[#E8EEF5] bg-[#F8F9FB] px-3 py-2.5">
          <span
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full"
            style={{ backgroundColor: `${accent}18`, color: accent }}
          >
            <UserRound className="size-4" strokeWidth={2.1} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[#0B1B33]">{highlight.hostName}</p>
            <p className="truncate text-[11px] text-[#64748B]">{highlight.hostRole}</p>
          </div>
        </div>

        {highlight.takeaways.length > 0 ? (
          <ul className="mt-4 space-y-2 border-t border-[#E8EEF5] pt-4">
            {highlight.takeaways.slice(0, 3).map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-xs leading-snug text-[#475569] sm:text-[13px]"
              >
                <Check className="mt-0.5 size-3.5 shrink-0" style={{ color: accent }} strokeWidth={2.5} />
                {item}
              </li>
            ))}
          </ul>
        ) : null}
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
