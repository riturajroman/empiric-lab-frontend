"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import type { TeamMember } from "@/types/home";

type PersonDetailModalProps = {
  person: TeamMember | null;
  variant?: "team" | "experts";
  onClose: () => void;
};

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export default function PersonDetailModal({
  person,
  variant = "team",
  onClose,
}: PersonDetailModalProps) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const isClient = useIsClient();
  const isTeam = variant === "team";

  useEffect(() => {
    if (!person) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [person, onClose]);

  if (!person || !isClient) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-100 flex items-end justify-center p-0 sm:items-center sm:p-6"
      role="presentation"
    >
      <button
        type="button"
        aria-label="Close dialog backdrop"
        className="absolute inset-0 z-0 cursor-pointer bg-black/50"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 flex max-h-[min(920px,100dvh)] w-full max-w-230 flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-h-[90vh] sm:rounded-3xl"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 z-50 flex size-10 cursor-pointer items-center justify-center rounded-full bg-white text-slate-800 shadow-[0_2px_10px_rgba(0,0,0,0.18)] ring-1 ring-black/10 transition hover:bg-slate-50 sm:top-4 sm:right-4"
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden>
            <path
              d="M6 6l12 12M18 6L6 18"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>

        <div className="overflow-y-auto overscroll-contain">
          <div className="p-4 pt-19 sm:p-6 sm:pt-8">
            <div
              className={`relative overflow-hidden rounded-2xl px-4 py-5 text-white sm:rounded-3xl sm:px-6 sm:py-6 ${
                isTeam ? "brand-gradient" : "bg-primary-700"
              }`}
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    "linear-gradient(115deg, transparent 40%, rgba(255,255,255,0.18) 55%, transparent 70%), repeating-linear-gradient(-35deg, transparent, transparent 18px, rgba(255,255,255,0.06) 18px, rgba(255,255,255,0.06) 19px)",
                }}
              />

              <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
                <div className="relative mx-auto size-30 shrink-0 overflow-hidden rounded-2xl bg-white/15 sm:mx-0 sm:size-35 lg:size-39">
                  {person.photo ? (
                    <Image
                      src={person.photo}
                      alt={person.name}
                      fill
                      sizes="156px"
                      className="object-cover object-top"
                    />
                  ) : null}
                </div>

                <div className="min-w-0 flex-1 text-center sm:text-left">
                  <h2
                    id={titleId}
                    className="font-heading text-2xl leading-tight font-bold sm:text-[1.75rem] lg:text-[2rem]"
                  >
                    {person.name}
                  </h2>
                  <dl className="mt-3 space-y-1 text-sm text-white/95 sm:text-[15px]">
                    <div>
                      <dt className="inline font-semibold">Current Role: </dt>
                      <dd className="inline">{person.currentRole}</dd>
                    </div>
                    <div>
                      <dt className="inline font-semibold">Qualification: </dt>
                      <dd className="inline">{person.qualification}</dd>
                    </div>
                    <div>
                      <dt className="inline font-semibold">Experience: </dt>
                      <dd className="inline">{person.experience}</dd>
                    </div>
                  </dl>
                </div>

                <a
                  href={person.linkedInUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 self-center rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50 sm:self-start lg:self-center"
                >
                  <Image
                    src="/images/testimonials/icon-linkedin.svg"
                    alt=""
                    width={20}
                    height={20}
                    className="size-5"
                  />
                  <span>LinkedIn Profile</span>
                  <svg viewBox="0 0 16 16" className="size-3.5 text-slate-500" fill="none" aria-hidden>
                    <path
                      d="M6 3h7v7M13 3L6.5 9.5M3 6v7h7"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          <div className="space-y-6 px-5 pb-8 sm:px-8 sm:pb-10">
            <section>
              <h3 className="font-heading text-lg font-bold text-slate-900 sm:text-xl">About</h3>
              {/<\/?[a-z][\s\S]*>/i.test(person.about) ? (
                <div
                  className="prose prose-sm mt-2 max-w-none text-slate-600 sm:text-[15px]"
                  dangerouslySetInnerHTML={{ __html: person.about }}
                />
              ) : (
                <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  {person.about}
                </p>
              )}
            </section>

            <section>
              <h3 className="font-heading text-lg font-bold text-slate-900 sm:text-xl">
                Expertise
              </h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {person.expertise.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-full bg-slate-100 px-3.5 py-1.5 text-xs font-medium text-slate-700 sm:text-sm"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
