"use client";

import Image from "next/image";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import SectionBadge from "@/components/ui/SectionBadge";
import HashScrollLink from "@/components/ui/HashScrollLink";

export default function CareersHero() {
  function selectTab(tab: "TRAINER" | "OTHER") {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("select-career-tab", { detail: tab }),
      );
    }
  }

  return (
    <section className="relative overflow-hidden bg-linear-to-b from-[#EEF5FF] via-[#F4F8FD] to-[#F8F9FB] pt-8 pb-14 lg:pt-12 lg:pb-20">
      {/* Decorative background radial glows */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/2 z-0 h-150 w-200 -translate-x-1/2 rounded-full opacity-60 blur-3xl"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(29, 89, 171, 0.18) 0%, rgba(234, 78, 26, 0.08) 50%, transparent 80%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 top-1/3 z-0 h-87.5 w-87.5 rounded-full bg-secondary-700/10 blur-3xl"
      />

      <div className="container relative z-10">
        <Breadcrumbs
          items={[
            { id: "home", label: "Home", href: "/", isHome: true },
            { id: "careers", label: "Careers With Empiric" },
          ]}
        />

        <div className="mt-8 grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Narrative & Quick Jump Actions */}
          <div className="lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <SectionBadge
                variant="outline"
                className="border-[#1D59AB]/30 bg-white/90 text-[#1D59AB] shadow-xs"
              >
                <span className="mr-1.5 inline-block size-2 rounded-full bg-secondary-700 animate-pulse" />
                Join Our Global Team
              </SectionBadge>
              <span className="inline-flex items-center rounded-full bg-secondary-700/10 px-3 py-1 text-xs font-bold text-secondary-700">
                Opportunities at Empiric
              </span>
            </div>

            <h1 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-[#0B1B33] sm:text-5xl lg:text-[3.25rem] lg:leading-[1.15]">
              Careers With <br className="hidden sm:inline" />
              <span className="bg-linear-to-r from-secondary-700 via-[#ff6a38] to-primary-700 bg-clip-text text-transparent">
                Empiric
              </span>
            </h1>

            <p className="mt-2 font-heading text-xl font-bold text-primary-700 sm:text-2xl">
              Build Your Career With Empiric
            </p>

            <p className="mt-5 text-base leading-relaxed text-[#475569] sm:text-lg sm:leading-8">
              At Empiric, we believe great people create meaningful impact. We
              welcome passionate professionals, trainers, consultants, and
              aspiring practitioners who want to learn, contribute, and grow
              with us.
            </p>

            <p className="mt-3 text-base leading-relaxed text-[#475569]">
              Whether you are looking to join as a trainer or explore
              opportunities in other roles, share your profile with us and
              become part of the Empiric journey.
            </p>

            {/* Quick Action Buttons */}
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
              <HashScrollLink
                href="#application-forms"
                onClick={() => selectTab("TRAINER")}
                className="group cursor-pointer inline-flex items-center justify-center gap-2 rounded-full bg-secondary-700 px-7 py-3.5 font-heading text-sm font-bold text-white shadow-lg shadow-secondary-700/25 transition duration-300 hover:bg-[#d84313] hover:shadow-xl active:scale-[0.98]"
              >
                <span>Apply as a Trainer</span>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="transition-transform duration-300 group-hover:translate-x-0.5"
                >
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </HashScrollLink>

              <HashScrollLink
                href="#application-forms"
                onClick={() => selectTab("OTHER")}
                className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-full border-2 border-primary-700/30 bg-white/90 px-7 py-3.5 font-heading text-sm font-bold text-primary-700 shadow-xs backdrop-blur transition-all duration-300 hover:border-primary-700 hover:bg-primary-700 hover:text-white active:scale-[0.98]"
              >
                <span>Explore Other Roles</span>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 5v14M19 12l-7 7-7-7" />
                </svg>
              </HashScrollLink>
            </div>
          </div>

          {/* Right Column: Full, Clean Career Image Showcase */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="relative w-full">
              <div
                aria-hidden
                className="pointer-events-none absolute -inset-4 rounded-3xl bg-linear-to-tr from-secondary-700/15 via-primary-700/15 to-transparent blur-2xl opacity-70"
              />

              <div className="relative overflow-hidden rounded-3xl border-4 border-white bg-white shadow-2xl">
                <Image
                  src="/career.jpg"
                  alt="Empiric Careers & Faculty Network"
                  width={800}
                  height={560}
                  className="w-auto h-90 lg:h-122.5 object-cover block transition duration-700 hover:scale-[1.02]"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
