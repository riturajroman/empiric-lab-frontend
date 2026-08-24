import HashScrollLink from "@/components/ui/HashScrollLink";
import SectionBadge from "@/components/ui/SectionBadge";
import { CONTACT_FORM_HREF } from "@/lib/contact-href";

const VALUES = [
  {
    title: "Delighting Every Client",
    desc: "Exceeding expectations in every workshop, coaching session, and enterprise advisory engagement.",
    icon: (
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
        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
      </svg>
    ),
  },
  {
    title: "Executing with Empathy",
    desc: "Understanding individual learning paces and unique organizational pain points with genuine care.",
    icon: (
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
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    title: "Elevating the Game",
    desc: "Raising delivery benchmarks continuously through industry best practices and deep practitioner rigor.",
    icon: (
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
        <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
        <polyline points="16 7 22 7 22 13" />
      </svg>
    ),
  },
  {
    title: "Developing Team Values",
    desc: "Instilling mutual trust, psychological safety, transparent communication, and shared ownership.",
    icon: (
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
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
  {
    title: "Innovating Continuously",
    desc: "Infusing neuro-linguistic techniques, interactive TBR pedagogies, and modern toolsets into every engagement.",
    icon: (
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
        <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    ),
  },
  {
    title: "Winning with Integrity",
    desc: "Uncompromising ethics, transparent outcomes, and authentic partnerships that stand the test of time.",
    icon: (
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
        <circle cx="12" cy="8" r="6" />
        <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
      </svg>
    ),
  },
];

export default function WhyEmpiricPromise() {
  return (
    <section className="relative overflow-hidden bg-[#EEF5FF]/70 py-16 sm:py-20 lg:py-28">
      <div className="container relative z-10">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center">
          <SectionBadge
            variant="outline"
            className="border-[#1D59AB]/30 bg-white text-[#1D59AB]"
          >
            Our Core Commitment
          </SectionBadge>
          <h2 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-[#0B1B33] sm:text-4xl lg:text-5xl">
            Our <span className="text-secondary-700">Promise</span>
          </h2>
          <p className="mt-3 font-heading text-xl font-bold text-primary-700 sm:text-2xl">
            Better Learning. Better Outcomes. Better Transformation.
          </p>
          <p className="mt-3 text-base leading-relaxed text-[#475569] sm:text-lg">
            We are committed to delighting every client, executing with empathy,
            elevating the game, developing team values, innovating continuously,
            and winning with integrity.
          </p>
        </div>

        {/* 6 Values Grid */}
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {VALUES.map((v, idx) => (
            <div
              key={idx}
              className="group rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary-700/30 hover:shadow-md"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-primary-700 to-primary-500 text-white shadow-xs transition-transform duration-300 group-hover:scale-110">
                  {v.icon}
                </div>
                <h3 className="font-heading text-base font-bold text-[#0B1B33]">
                  {v.title}
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                {v.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Manifesto Highlight Card */}
        <div className="mt-14 overflow-hidden rounded-3xl bg-linear-to-br from-[#0B1B33] via-[#0D2447] to-[#1D59AB] p-8 text-center text-white shadow-2xl sm:p-12 lg:p-14">
          <div className="mx-auto max-w-3xl">
            <span className="inline-block rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-secondary-300">
              The Empiric Creed
            </span>

            <p className="mt-6 font-heading text-xl font-normal leading-relaxed text-slate-200 sm:text-2xl">
              At Empiric, we don&apos;t believe learning ends with a
              certificate.
            </p>

            <h3 className="mt-4 font-heading text-2xl font-black leading-tight sm:text-3xl lg:text-4xl text-white">
              We believe learning should create capability, confidence, and
              meaningful change.
            </h3>

            {/* Dual CTAs */}
            <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row sm:items-center">
              <HashScrollLink
                href="/#home-courses"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-secondary-700 px-8 py-4 font-heading text-sm font-bold text-white shadow-lg shadow-secondary-700/30 transition duration-300 hover:bg-[#d84313] hover:shadow-xl active:scale-[0.98]"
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
                >
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </HashScrollLink>

              <HashScrollLink
                href={CONTACT_FORM_HREF}
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-white/40 bg-white/10 px-8 py-4 font-heading text-sm font-bold text-white backdrop-blur transition duration-300 hover:border-white hover:bg-white hover:text-[#0B1B33] active:scale-[0.98]"
              >
                <span>Connect Us</span>
              </HashScrollLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
