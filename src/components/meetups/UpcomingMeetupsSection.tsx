"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  MapPin,
  Users,
  Video,
  Home,
  GraduationCap,
  BookOpen,
} from "lucide-react";
import MeetupModal, {
  type MeetupModalMode,
} from "@/components/meetups/MeetupModal";
import type { MeetupEvent } from "@/types/meetups";

const MODE_LABEL: Record<MeetupEvent["mode"], string> = {
  online: "Online",
  offline: "On-site",
  hybrid: "Hybrid",
};

/**
 * Upcoming meetups carousel — View Details + Register open the shared modal.
 */
export default function UpcomingMeetupsSection({
  eyebrow = "Coming Up",
  heading,
  subtext,
  events,
}: {
  eyebrow?: string;
  heading: string;
  subtext: string;
  events: MeetupEvent[];
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [activeMeetup, setActiveMeetup] = useState<MeetupEvent | null>(null);
  const [modalMode, setModalMode] = useState<MeetupModalMode>("details");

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

  const scrollByPage = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.querySelector<HTMLElement>("[data-meetup-card]");
    const gap = 24;
    const step = firstCard ? firstCard.offsetWidth + gap : el.clientWidth * 0.9;
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  function openModal(meetup: MeetupEvent, mode: MeetupModalMode) {
    setActiveMeetup(meetup);
    setModalMode(mode);
  }

  return (
    <section id="upcoming-meetups" className="scroll-mt-24 bg-white py-12 sm:py-14 lg:py-16">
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

          {events.length > 0 && (
            <div className="hidden items-center gap-2 sm:flex">
              <NavArrow
                label="Previous meetups"
                disabled={!canPrev}
                onClick={() => scrollByPage(-1)}
                direction="prev"
              />
              <NavArrow
                label="Next meetups"
                disabled={!canNext}
                onClick={() => scrollByPage(1)}
                direction="next"
              />
            </div>
          )}
        </div>

        {events.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-[#F8F9FB] p-8 text-center sm:p-12 lg:p-14 shadow-xs">
            <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-secondary-700/10 text-secondary-700">
              <Users className="size-8" />
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-slate-200/80 px-3 py-1 text-xs font-semibold text-slate-700">
              Community Meetups
            </span>
            <h3 className="mt-3 font-heading text-2xl font-bold text-slate-900 sm:text-3xl">
              No Meetups Scheduled Yet
            </h3>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              We haven&apos;t scheduled any upcoming community meetups at the moment. We are actively organizing new interactive sessions, coach roundtables, and practitioner networking events. Stay tuned!
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-linear-to-r from-[#00438E] to-[#1D59AB] px-5 py-3 font-heading text-sm font-bold text-white shadow-[0_6px_18px_rgba(0,67,142,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_8px_24px_rgba(0,67,142,0.3)] cursor-pointer"
              >
                <Home className="size-4" />
                Go to Home
              </Link>

              <Link
                href="/#home-courses"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-linear-to-r from-[#EA4E1A] to-[#FD331F] px-5 py-3 font-heading text-sm font-bold text-white shadow-[0_6px_18px_rgba(234,78,26,0.25)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_8px_24px_rgba(234,78,26,0.35)] cursor-pointer"
              >
                <GraduationCap className="size-4" />
                Explore Our Courses
              </Link>

              <Link
                href="/webinars"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-linear-to-r from-[#0B1B33] to-[#1E293B] px-5 py-3 font-heading text-sm font-bold text-white shadow-[0_6px_18px_rgba(11,27,51,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_8px_24px_rgba(11,27,51,0.3)] cursor-pointer"
              >
                <Video className="size-4" />
                Watch Webinars
              </Link>

              <Link
                href="/blog"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-linear-to-r from-[#4F46E5] to-[#6366F1] px-5 py-3 font-heading text-sm font-bold text-white shadow-[0_6px_18px_rgba(79,70,229,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_8px_24px_rgba(79,70,229,0.3)] cursor-pointer"
              >
                <BookOpen className="size-4" />
                Read Blogs
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div
              ref={trackRef}
              className="-mx-1 mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto px-1 py-4 scrollbar-none sm:mt-10 sm:gap-6"
            >
              {events.map((event) => (
                <div
                  key={event.id}
                  data-meetup-card
                  className="w-[min(100%,300px)] shrink-0 snap-start sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]"
                >
                  <MeetupCard
                    event={event}
                    onViewDetails={() => openModal(event, "details")}
                    onRegister={() => openModal(event, "register")}
                  />
                </div>
              ))}
            </div>

            <div className="mt-4 flex justify-center gap-2 sm:hidden">
              <NavArrow
                label="Previous meetups"
                disabled={!canPrev}
                onClick={() => scrollByPage(-1)}
                direction="prev"
              />
              <NavArrow
                label="Next meetups"
                disabled={!canNext}
                onClick={() => scrollByPage(1)}
                direction="next"
              />
            </div>
          </>
        )}
      </div>

      <MeetupModal
        meetup={activeMeetup}
        mode={modalMode}
        onModeChange={setModalMode}
        onClose={() => setActiveMeetup(null)}
      />
    </section>
  );
}

function MeetupCard({
  event,
  onViewDetails,
  onRegister,
}: {
  event: MeetupEvent;
  onViewDetails: () => void;
  onRegister: () => void;
}) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white transition duration-300 hover:-translate-y-0.5 hover:border-[#D7E4F4]">
      <div className="relative aspect-16/10 overflow-hidden bg-[#D7E4F4]">
        {event.image ? (
          <Image
            src={event.image}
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
            <CalendarDays
              className="size-4 shrink-0 text-primary-700"
              strokeWidth={2.1}
            />
            {event.dateLabel}
          </li>
          <li className="flex items-center gap-2">
            <Clock3
              className="size-4 shrink-0 text-secondary-700"
              strokeWidth={2.1}
            />
            <span>
              {event.timeLabel}
              {event.durationLabel ? (
                <span className="text-[#94A3B8]"> · {event.durationLabel}</span>
              ) : null}
            </span>
          </li>
          <li className="flex items-center gap-2">
            {event.mode === "online" ? (
              <>
                <Video className="size-4 shrink-0 text-primary-700" strokeWidth={2.1} />
                <span>Online Session</span>
              </>
            ) : (
              <>
                <MapPin className="size-4 shrink-0 text-[#64748B]" strokeWidth={2.1} />
                <span>
                  {event.city || event.locationLabel || "On-site"}
                  <span className="text-[#94A3B8]"> · {MODE_LABEL[event.mode]}</span>
                </span>
              </>
            )}
          </li>
        </ul>

        <div className="mt-auto grid grid-cols-2 gap-2.5 pt-5">
          <button
            type="button"
            onClick={onViewDetails}
            className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl border border-[#D7E4F4] bg-[#F4F8FD] px-2 text-sm font-bold text-primary-700 transition duration-300 hover:border-primary-700/30 hover:bg-[#EEF5FF]"
          >
            View Details
          </button>
          <button
            type="button"
            onClick={onRegister}
            className="brand-gradient inline-flex h-11 cursor-pointer items-center justify-center rounded-xl px-2 text-sm font-bold text-white shadow-[0_8px_18px_rgba(253,51,31,0.22)] transition hover:brightness-105"
          >
            Register
          </button>
        </div>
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
