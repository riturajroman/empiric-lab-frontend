import Image from "next/image";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import SectionBadge from "@/components/ui/SectionBadge";
import HashScrollLink from "@/components/ui/HashScrollLink";
import { CONTACT_FORM_HREF } from "@/lib/contact-href";

const STATS = [
  { value: "500K+", label: "Professionals Trained", tone: "blue" },
  { value: "150+", label: "Global Industry Experts", tone: "orange" },
  { value: "130+", label: "Countries Reached", tone: "indigo" },
  { value: "98%", label: "First-Attempt Pass Rate", tone: "emerald" },
];

const HIGHLIGHT_BADGES = [
  { label: "TBR Certified Training", icon: "lucide:graduation-cap" },
  { label: "NLP-Accelerated Delivery", icon: "lucide:brain" },
  { label: "Agile in Non-IT & Tech", icon: "lucide:layers" },
  { label: "Outcome-Driven Consulting", icon: "lucide:target" },
];

export default function WhyEmpiricHero() {
  return (
    <section className="relative overflow-hidden bg-linear-to-b from-[#EEF5FF] via-[#F4F8FD] to-[#F8F9FB] pt-8 pb-16 lg:pt-12 lg:pb-24">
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
            { id: "why-empiric", label: "Why Empiric" },
          ]}
        />

        <div className="mt-8 grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Narrative & Action */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <SectionBadge
                variant="outline"
                className="border-[#1D59AB]/30 bg-white/90 text-[#1D59AB] shadow-sm"
              >
                <span className="mr-1.5 inline-block size-2 rounded-full bg-secondary-700 animate-pulse" />
                Why Choose Empiric
              </SectionBadge>
              <span className="inline-flex items-center rounded-full bg-secondary-700/10 px-3 py-1 text-xs font-bold text-secondary-700">
                The Empiric Advantage
              </span>
            </div>

            <h1 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-[#0B1B33] sm:text-5xl lg:text-[3.25rem] lg:leading-[1.15]">
              Expertise. Experience. <br className="hidden sm:inline" />
              <span className="bg-linear-to-r from-secondary-700 via-[#ff6a38] to-primary-700 bg-clip-text text-transparent">
                Meaningful Impact.
              </span>
            </h1>

            <p className="mt-6 text-base leading-relaxed text-[#475569] sm:text-lg sm:leading-8">
              We, at Empiric, have a team of renowned industry leaders and
              accomplished subject matter experts. Their brilliant blend of
              expertise and knowledge ensures consistency and quality across our
              training and consulting services.
            </p>

            {/* Core Focus Callout Card */}
            <div className="relative mt-6 overflow-hidden rounded-2xl border border-primary-700/20 bg-linear-to-r from-[#1D59AB]/[0.07] via-white to-secondary-700/5 p-5 shadow-[0_4px_20px_rgba(29,89,171,0.06)]">
              <div className="flex items-start gap-3.5">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-700 text-white shadow-md shadow-primary-700/20">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-primary-700">
                    Our Core Focus
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#0B1B33] sm:text-base">
                    Deliver practical learning, meaningful transformation, and
                    exceptional customer experiences.
                  </p>
                </div>
              </div>
            </div>

            {/* CTA Actions */}
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
              <HashScrollLink
                href="/#home-courses"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-secondary-700 px-7 py-3.5 font-heading text-sm font-bold text-white shadow-lg shadow-secondary-700/25 transition-all duration-300 hover:bg-[#d84313] hover:shadow-xl hover:shadow-secondary-700/35 active:scale-[0.98]"
              >
                <span>Explore Our Courses</span>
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
                href={CONTACT_FORM_HREF}
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-primary-700/30 bg-white/90 px-7 py-3.5 font-heading text-sm font-bold text-primary-700 shadow-sm backdrop-blur transition-all duration-300 hover:border-primary-700 hover:bg-primary-700 hover:text-white active:scale-[0.98]"
              >
                <span>Talk to Our Consultants</span>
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
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </HashScrollLink>
            </div>
          </div>

          {/* Right Column: Visual Composite Showcase Card */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_20px_50px_rgba(11,27,51,0.09)] sm:p-8">
              {/* Top Accent Gradient Bar */}
              <div className="absolute inset-x-8 top-0 h-1.5 rounded-b-full bg-linear-to-r from-primary-700 via-secondary-700 to-primary-700" />

              <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Transforming Careers
                  </span>
                  <h3 className="mt-0.5 font-heading text-lg font-bold text-[#0B1B33]">
                    Empiric by the Numbers
                  </h3>
                </div>
                <div className="flex size-10 items-center justify-center rounded-2xl bg-secondary-700/10 text-secondary-700">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                </div>
              </div>

              {/* 2x2 Stats Grid */}
              <div className="mt-6 grid grid-cols-2 gap-4">
                {STATS.map((stat, idx) => (
                  <div
                    key={idx}
                    className="group rounded-2xl border border-slate-100 bg-[#F8FAFC] p-4 transition-all duration-300 hover:border-primary-700/20 hover:bg-[#EEF5FF]/50"
                  >
                    <div className="font-heading text-2xl font-extrabold text-[#0B1B33] sm:text-3xl">
                      {stat.value}
                    </div>
                    <div className="mt-1 text-xs font-medium text-slate-600 leading-snug">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Badges Carousel / List */}
              <div className="mt-6 border-t border-slate-100 pt-5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Signature Methodologies
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {HIGHLIGHT_BADGES.map((b, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center rounded-lg border border-slate-200/90 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs"
                    >
                      <span className="mr-1.5 size-1.5 rounded-full bg-primary-700" />
                      {b.label}
                    </span>
                  ))}
                </div>
              </div>

              {/* Social Proof Learner Pill */}
              <div className="mt-6 flex items-center justify-between rounded-2xl bg-linear-to-r from-[#0B1B33] to-[#1D59AB] p-4 text-white shadow-md">
                <div className="flex -space-x-2 overflow-hidden">
                  {["/user1.jpg", "/user2.jpg", "/user3.jpg", "/user4.jpg"].map(
                    (src, i) => (
                      <div
                        key={i}
                        className="relative size-8 rounded-full border-2 border-white overflow-hidden bg-slate-200"
                      >
                        <Image
                          src={src}
                          alt="Empiric Alum"
                          width={32}
                          height={32}
                          className="size-full object-cover"
                        />
                      </div>
                    ),
                  )}
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-white">
                    144,000+ Alumni
                  </div>
                  <div className="text-[11px] text-slate-200">
                    Leading Fortune 500 Teams
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
