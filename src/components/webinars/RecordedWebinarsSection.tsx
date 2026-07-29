"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Play,
  Star,
  UserRound,
} from "lucide-react";
import type { RecordedWebinar } from "@/types/webinars";
import YoutubeVideoModal from "@/components/webinars/YoutubeVideoModal";

export default function RecordedWebinarsSection({
  eyebrow = "On Demand",
  heading,
  subtext,
  webinars,
}: {
  eyebrow?: string;
  heading: string;
  subtext: string;
  webinars: RecordedWebinar[];
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [activeVideo, setActiveVideo] = useState<{
    id: string;
    title: string;
  } | null>(null);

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
  }, [updateArrows, webinars.length]);

  const scrollByPage = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.querySelector<HTMLElement>("[data-webinar-card]");
    const gap = 24;
    const step = firstCard ? firstCard.offsetWidth + gap : el.clientWidth * 0.9;
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  return (
    <section className="bg-white py-12 sm:py-14 lg:py-16">
      <div className="container">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.16em] text-secondary-700 uppercase sm:text-[13px]">
              {eyebrow}
            </p>
            <h2 className="mt-2 font-heading text-[28px] leading-tight font-bold tracking-tight text-[#0B1B33] sm:text-3xl lg:text-[36px]">
              {heading}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#64748B] sm:text-base">
              {subtext}
            </p>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <CarouselArrow
              label="Previous recorded webinars"
              disabled={!canPrev}
              onClick={() => scrollByPage(-1)}
              direction="prev"
            />
            <CarouselArrow
              label="Next recorded webinars"
              disabled={!canNext}
              onClick={() => scrollByPage(1)}
              direction="next"
            />
          </div>
        </div>

        <div
          ref={trackRef}
          className="-mx-1 mt-9 flex snap-x snap-mandatory gap-5 overflow-x-auto px-1 py-4 scrollbar-none sm:mt-11 sm:gap-6"
        >
          {webinars.map((webinar) => (
            <div
              key={webinar.id}
              data-webinar-card
              className="w-[min(100%,300px)] shrink-0 snap-start sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]"
            >
              <RecordedWebinarCard
                webinar={webinar}
                onWatch={() =>
                  setActiveVideo({
                    id: webinar.youtubeVideoId,
                    title: webinar.title,
                  })
                }
              />
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-center gap-2 sm:hidden">
          <CarouselArrow
            label="Previous recorded webinars"
            disabled={!canPrev}
            onClick={() => scrollByPage(-1)}
            direction="prev"
          />
          <CarouselArrow
            label="Next recorded webinars"
            disabled={!canNext}
            onClick={() => scrollByPage(1)}
            direction="next"
          />
        </div>
      </div>

      <YoutubeVideoModal
        videoId={activeVideo?.id ?? null}
        title={activeVideo?.title}
        onClose={() => setActiveVideo(null)}
      />
    </section>
  );
}

function CarouselArrow({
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
      className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-[#D7E4F4] bg-white text-[#0B1B33] shadow-[0_6px_16px_rgba(15,23,42,0.06)] transition hover:border-primary-700/35 hover:bg-[#F4F8FD] hover:text-primary-700 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-[#D7E4F4] disabled:hover:bg-white disabled:hover:text-[#0B1B33]"
    >
      <Icon className="size-5" strokeWidth={2.25} />
    </button>
  );
}

function RecordedWebinarCard({
  webinar,
  onWatch,
}: {
  webinar: RecordedWebinar;
  onWatch: () => void;
}) {
  const initials = webinar.speaker.name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white  transition duration-300 hover:-translate-y-1 hover:border-[#9ac0ee]">
      <button
        type="button"
        onClick={onWatch}
        aria-label={`Watch ${webinar.title}`}
        className="relative aspect-16/10 cursor-pointer overflow-hidden text-left"
      >
        <Image
          src={webinar.image}
          alt=""
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 90vw"
          className="object-cover transition duration-500 group-hover:scale-[1.05]"
        />
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(4,11,22,0.05) 0%, rgba(0,67,142,0.28) 55%, rgba(4,11,22,0.62) 100%)",
          }}
        />

        {webinar.isFree && (
          <span className="absolute top-3 left-3 rounded-full bg-[#16A34A] px-2.5 py-1 text-[11px] font-bold tracking-wide text-white uppercase shadow-[0_6px_14px_rgba(22,163,74,0.35)]">
            Free
          </span>
        )}

        <span className="absolute top-1/2 left-1/2 inline-flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-primary-700 shadow-[0_12px_28px_rgba(4,11,22,0.35)] ring-4 ring-white/25 transition duration-300 group-hover:scale-110">
          <Play className="ml-0.5 size-6 fill-current" strokeWidth={0} />
        </span>

        <span className="absolute right-3 bottom-3 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-[11px] font-bold tracking-widest text-white uppercase backdrop-blur-sm">
          {webinar.topic}
        </span>
      </button>

      <div className="flex flex-1 flex-col px-5 pt-5 pb-5 sm:px-6">
        <h3 className="font-heading text-base leading-snug font-bold tracking-tight text-[#0B1B33] sm:text-[17px]">
          {webinar.title}
        </h3>

        <div className="mt-4 flex items-start gap-3">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-[#00438E] to-[#1D59AB] text-[11px] font-bold tracking-wide text-white shadow-[0_8px_16px_rgba(29,89,171,0.28)]">
            {initials || <UserRound className="size-4" strokeWidth={2.2} />}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[#0F172A]">{webinar.speaker.name}</p>
            {webinar.speaker.role ? (
              <p className="mt-0.5 truncate text-xs font-medium text-[#64748B]">{webinar.speaker.role}</p>
            ) : null}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {webinar.rating ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#F5E6C8] bg-[#FFF8EB] px-2.5 py-1 text-xs font-bold text-[#B45309]">
              <Star className="size-3.5 fill-current" strokeWidth={0} />
              {webinar.rating}
            </span>
          ) : null}
          {webinar.durationLabel ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#D7E4F4] bg-[#F4F8FD] px-2.5 py-1 text-xs font-semibold text-[#475569]">
              <Clock3 className="size-3.5" strokeWidth={2.1} />
              {webinar.durationLabel}
            </span>
          ) : null}
        </div>

        <div className="mt-auto pt-5">
          <button
            type="button"
            onClick={onWatch}
            className="brand-gradient inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-bold text-white shadow-[0_10px_22px_rgba(253,51,31,0.22)] transition duration-300 hover:brightness-105"
          >
            Watch Video
            <ArrowRight className="size-4" strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </article>
  );
}
