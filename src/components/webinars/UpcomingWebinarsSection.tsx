"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  Clock3,
  UserRound,
} from "lucide-react";
import type { WebinarEvent } from "@/types/webinars";

export default function UpcomingWebinarsSection({
  eyebrow = "Live Sessions",
  heading,
  subtext,
  webinars,
  initialCount,
}: {
  eyebrow?: string;
  heading: string;
  subtext: string;
  webinars: WebinarEvent[];
  initialCount: number;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? webinars : webinars.slice(0, initialCount);
  const canExpand = webinars.length > initialCount;

  function handleToggleExpand() {
    if (expanded) {
      const el = sectionRef.current;
      const SCROLL_OFFSET = 100;
      const targetTop = el
        ? el.getBoundingClientRect().top + window.scrollY - SCROLL_OFFSET
        : null;

      setExpanded(false);

      if (targetTop !== null && window.scrollY > targetTop) {
        requestAnimationFrame(() => {
          window.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
        });
      }
      return;
    }
    setExpanded(true);
  }

  return (
    <section ref={sectionRef} id="resources" className="scroll-mt-24 relative overflow-hidden bg-[#F8F9FB] py-12 sm:py-14 lg:py-16">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 50% 40% at 100% 0%, rgba(29,89,171,0.06) 0%, transparent 50%)",
        }}
      />

      <div className="container relative">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-bold tracking-[0.16em] text-primary-700 uppercase sm:text-[13px]">
            {eyebrow}
          </p>
          <h2 className="mt-2 font-heading text-[28px] leading-tight font-bold tracking-tight text-[#0B1B33] sm:text-3xl lg:text-[36px]">
            {heading}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#64748B] sm:text-base">
            {subtext}
          </p>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-5 sm:mt-11 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {visible.map((webinar) => (
            <UpcomingWebinarCard key={webinar.id} webinar={webinar} />
          ))}
        </div>

        {canExpand && (
          <div className="mt-8 flex justify-center sm:mt-10">
            <button
              type="button"
              onClick={handleToggleExpand}
              aria-expanded={expanded}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#D7E4F4] bg-white px-5 py-2.5 text-sm font-bold text-primary-700 shadow-[0_6px_18px_rgba(15,23,42,0.05)] transition hover:border-primary-700/30 hover:bg-[#F4F8FD]"
            >
              {expanded ? "Show less" : "View more"}
              <ChevronDown
                className={`size-4 transition duration-300 ${expanded ? "rotate-180" : ""}`}
                strokeWidth={2.4}
              />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function UpcomingWebinarCard({ webinar }: { webinar: WebinarEvent }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-[0_12px_36px_rgba(15,23,42,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_52px_rgba(15,23,42,0.12)]">
      <div className="relative aspect-16/10 overflow-hidden">
        <Image
          src={webinar.image}
          alt=""
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition duration-500 group-hover:scale-[1.04]"
        />
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(4,11,22,0.08) 0%, rgba(0,67,142,0.35) 70%, rgba(4,11,22,0.55) 100%)",
          }}
        />

        {webinar.isFree && (
          <span className="absolute top-3 left-3 rounded-md bg-[#16A34A] px-2.5 py-1 text-[11px] font-bold tracking-wide text-white uppercase shadow-[0_6px_14px_rgba(22,163,74,0.35)]">
            Free
          </span>
        )}

        <span className="absolute right-3 bottom-3 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11px] font-bold tracking-widest text-white uppercase backdrop-blur-sm">
          {webinar.topic}
        </span>
      </div>

      <div className="flex flex-1 flex-col px-5 pt-5 pb-5 sm:px-6">
        <h3 className="font-heading text-base leading-snug font-bold tracking-tight text-[#0B1B33] sm:text-[17px]">
          {webinar.title}
        </h3>

        <ul className="mt-3.5 space-y-2 text-sm text-[#475569]">
          <li className="flex items-center gap-2">
            <CalendarDays className="size-4 shrink-0 text-primary-700" strokeWidth={2.1} />
            <span className="font-medium">{webinar.dateLabel}</span>
          </li>
          <li className="flex items-center gap-2">
            <Clock3 className="size-4 shrink-0 text-secondary-700" strokeWidth={2.1} />
            <span>
              {webinar.timeLabel}
              <span className="text-[#94A3B8]"> · {webinar.durationLabel}</span>
            </span>
          </li>
          <li className="flex items-center gap-2">
            <UserRound className="size-4 shrink-0 text-[#64748B]" strokeWidth={2.1} />
            <span>
              <span className="font-semibold text-[#0F172A]">{webinar.speaker.name}</span>
              <span className="text-[#94A3B8]"> · {webinar.speaker.role}</span>
            </span>
          </li>
        </ul>

        <div className="mt-auto pt-5">
          <Link
            href={webinar.href}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#D7E4F4] bg-[#F4F8FD] text-sm font-bold text-primary-700 transition duration-300 hover:border-primary-700/30 hover:bg-[#EEF5FF] hover:shadow-[0_6px_16px_rgba(29,89,171,0.12)]"
          >
            View Webinar
            <ArrowRight
              className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
              strokeWidth={2.5}
            />
          </Link>
        </div>
      </div>
    </article>
  );
}
