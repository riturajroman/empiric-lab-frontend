"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, ExternalLink, Quote, Star, X } from "lucide-react";
import type { Testimonial } from "@/types/home";

type TestimonialsModalProps = {
  testimonials: Testimonial[];
  initialTestimonialId?: string | null;
  onClose: () => void;
};

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export default function TestimonialsModal({
  testimonials,
  initialTestimonialId,
  onClose,
}: TestimonialsModalProps) {
  const titleId = useId();
  const isClient = useIsClient();
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const scrollListRef = useRef<HTMLDivElement>(null);

  // Determine initial index
  const initialIndex = Math.max(
    0,
    testimonials.findIndex((t) => t.id === initialTestimonialId),
  );
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [viewMode, setViewMode] = useState<"featured" | "list">("featured");

  const current = testimonials[activeIndex] ?? testimonials[0];

  // Lock body scroll & handle ESC key
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft") {
        setActiveIndex((prev) => (prev > 0 ? prev - 1 : testimonials.length - 1));
      } else if (e.key === "ArrowRight") {
        setActiveIndex((prev) => (prev < testimonials.length - 1 ? prev + 1 : 0));
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [testimonials.length, onClose]);

  // Auto-scroll selected thumbnail into view in the top navigation strip
  useEffect(() => {
    const activeEl = document.getElementById(`thumb-${current?.id}`);
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  }, [current?.id]);

  if (!current || !isClient) return null;

  const goToNext = () => {
    setActiveIndex((prev) => (prev < testimonials.length - 1 ? prev + 1 : 0));
  };

  const goToPrev = () => {
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : testimonials.length - 1));
  };

  return createPortal(
    <div
      className="fixed inset-0 z-100 flex items-center justify-center p-3 sm:p-5 md:p-6"
      role="presentation"
    >
      {/* Backdrop — clicking outside closes the modal */}
      <button
        type="button"
        aria-label="Close modal backdrop"
        onClick={onClose}
        className="absolute inset-0 z-0 cursor-pointer bg-slate-950/70 backdrop-blur-md transition-opacity animate-in fade-in duration-200"
      />

      {/* Modal Dialog Content */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/40 bg-white shadow-[0_25px_70px_rgba(11,27,51,0.35)] animate-in zoom-in-95 fade-in duration-200"
      >
        {/* Top Header Bar */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-linear-to-r from-slate-50 via-white to-slate-50 px-5 py-4 sm:px-8 sm:py-5">
          <div className="min-w-0 pr-4">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-primary-700/10 px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-primary-700 uppercase sm:text-xs">
                Verified Student Reviews
              </span>
              <span className="hidden text-xs font-semibold text-slate-400 sm:inline">
                • {testimonials.length} Authentic Stories
              </span>
            </div>
            <h3
              id={titleId}
              className="mt-1 truncate font-heading text-lg font-bold text-[#181445] sm:text-2xl"
            >
              Learner Experience &amp; Success Stories
            </h3>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <div className="hidden items-center rounded-xl bg-slate-100 p-1 sm:flex">
              <button
                type="button"
                onClick={() => setViewMode("featured")}
                className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-bold transition ${
                  viewMode === "featured"
                    ? "bg-white text-primary-700 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                One-by-One
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-bold transition ${
                  viewMode === "list"
                    ? "bg-white text-primary-700 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                View All List
              </button>
            </div>

            {/* Close Button */}
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-primary-700 hover:text-white sm:size-10"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>

        {/* Thumbnail Selector Strip */}
        <div className="shrink-0 border-b border-slate-100 bg-[#F8FAFD] px-4 py-3 sm:px-8">
          <div className="flex items-center justify-between gap-2 pb-1.5 text-xs">
            <span className="font-semibold text-slate-500">
              Select learner to view story:
            </span>
            <span className="font-bold text-primary-700">
              {activeIndex + 1} of {testimonials.length}
            </span>
          </div>

          <div
            ref={scrollListRef}
            className="flex items-center gap-2.5 overflow-x-auto py-1 scrollbar-thin"
          >
            {testimonials.map((t, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={t.id}
                  id={`thumb-${t.id}`}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    if (viewMode === "list") {
                      const itemEl = document.getElementById(`list-item-${t.id}`);
                      itemEl?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }
                  }}
                  className={`group flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-left transition-all ${
                    isSelected
                      ? "border-primary-700 bg-primary-700 text-white shadow-sm ring-2 ring-primary-700/20"
                      : "border-slate-200/90 bg-white text-slate-700 hover:border-primary-700/40 hover:bg-slate-50"
                  }`}
                >
                  <div className="relative size-6 shrink-0 overflow-hidden rounded-full bg-slate-200">
                    {t.avatar ? (
                      <Image
                        src={t.avatar}
                        alt={t.name}
                        fill
                        sizes="24px"
                        className="object-cover"
                      />
                    ) : null}
                  </div>
                  <span className="max-w-28 truncate text-xs font-semibold sm:max-w-36">
                    {t.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-8">
          {viewMode === "featured" ? (
            /* One-by-One Spotlight View */
            <div className="flex flex-col justify-between gap-6">
              <div className="rounded-2xl border border-slate-100 bg-linear-to-b from-white to-[#F8FAFD] p-6 shadow-sm sm:p-8">
                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-4">
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-full border-2 border-primary-700/20 bg-slate-100 shadow-sm sm:size-16">
                      {current.avatar ? (
                        <Image
                          src={current.avatar}
                          alt={current.name}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-heading text-lg font-bold text-[#181445] sm:text-xl">
                        {current.name}
                      </h4>
                      <p className="text-xs font-medium text-[#797586] sm:text-sm">
                        {current.role}
                      </p>
                      <div className="mt-1 flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className="size-3.5 fill-[#FFB800] text-[#FFB800]"
                          />
                        ))}
                        <span className="ml-1 text-[11px] font-bold text-slate-500">
                          5.0 Verified Review
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* LinkedIn Profile Button */}
                  {current.linkedinHref && current.linkedinHref !== "#" ? (
                    <a
                      href={current.linkedinHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-primary-700/20 bg-white px-4 py-2.5 text-xs font-bold text-primary-700 shadow-xs transition hover:bg-primary-700 hover:text-white sm:text-sm"
                    >
                      <Image
                        src="/images/testimonials/icon-linkedin.svg"
                        alt=""
                        width={18}
                        height={18}
                        className="size-4.5"
                      />
                      <span>View LinkedIn Profile</span>
                      <ExternalLink className="size-3.5 opacity-70" />
                    </a>
                  ) : null}
                </div>

                {/* Full Un-truncated Quote */}
                <div className="relative mt-6">
                  <Quote className="absolute -top-3 -left-2 size-8 text-primary-700/10" />
                  <p className="relative z-1 whitespace-pre-line text-sm leading-relaxed font-normal text-slate-700 sm:text-base sm:leading-8">
                    &ldquo;{current.quote}&rdquo;
                  </p>
                </div>
              </div>

              {/* Navigation Footer Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goToPrev}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:border-primary-700/40 hover:bg-slate-50 sm:text-sm"
                  >
                    <ChevronLeft className="size-4" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    onClick={goToNext}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary-700 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-primary-800 sm:text-sm"
                  >
                    <span>Next Story</span>
                    <ChevronRight className="size-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    className="cursor-pointer text-xs font-semibold text-secondary-700 transition hover:underline sm:text-sm"
                  >
                    Browse all {testimonials.length} reviews as list &rarr;
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Full Scrollable List View of All Testimonials */
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-1">
                <p className="text-xs font-semibold text-slate-500 sm:text-sm">
                  Showing all {testimonials.length} learner testimonials with complete reviews:
                </p>
                <button
                  type="button"
                  onClick={() => setViewMode("featured")}
                  className="cursor-pointer text-xs font-bold text-primary-700 hover:underline"
                >
                  &larr; Switch to One-by-One view
                </button>
              </div>

              {testimonials.map((t, idx) => (
                <article
                  key={t.id}
                  id={`list-item-${t.id}`}
                  className={`rounded-2xl border p-5 transition-all sm:p-6 ${
                    idx === activeIndex
                      ? "border-primary-700/40 bg-[#EEF5FF]/30 shadow-md ring-1 ring-primary-700/20"
                      : "border-slate-200/80 bg-white hover:border-slate-300 hover:shadow-sm"
                  }`}
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3.5">
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-slate-100">
                        {t.avatar ? (
                          <Image
                            src={t.avatar}
                            alt={t.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-heading text-base font-bold text-[#181445]">
                            {t.name}
                          </h4>
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className="size-3 fill-[#FFB800] text-[#FFB800]"
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-xs font-medium text-[#797586]">{t.role}</p>
                      </div>
                    </div>

                    {t.linkedinHref && t.linkedinHref !== "#" ? (
                      <a
                        href={t.linkedinHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex cursor-pointer items-center gap-1.5 self-start rounded-lg border border-primary-700/20 bg-white px-3 py-1.5 text-xs font-bold text-primary-700 shadow-2xs transition hover:bg-primary-700 hover:text-white sm:self-auto"
                      >
                        <Image
                          src="/images/testimonials/icon-linkedin.svg"
                          alt=""
                          width={16}
                          height={16}
                          className="size-4"
                        />
                        <span>LinkedIn</span>
                        <ExternalLink className="size-3 opacity-60" />
                      </a>
                    ) : null}
                  </div>

                  <p className="mt-3.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
