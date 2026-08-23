import HashScrollLink from "@/components/ui/HashScrollLink";

export default function CareersClosingCta() {
  return (
    <section className="bg-linear-to-b from-white to-[#F8F9FB] py-16 sm:py-20 lg:py-24">
      <div className="container">
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#0B1B33] via-[#0D2447] to-[#1D59AB] p-8 text-center text-white shadow-2xl sm:p-12 lg:p-16">
          {/* Subtle background decorative glows */}
          <div
            aria-hidden
            className="pointer-events-none absolute -right-20 -top-20 z-0 size-80 rounded-full bg-secondary-700/15 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -left-20 -bottom-20 z-0 size-80 rounded-full bg-primary-700/20 blur-3xl"
          />

          <div className="relative z-10 mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-secondary-300 backdrop-blur">
              <span className="size-2 rounded-full bg-secondary-400 animate-pulse" />
              Join Our Mission
            </span>

            <h2 className="mt-5 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl text-white">
              Start Your Journey With Empiric
            </h2>

            <p className="mt-4 text-base leading-relaxed text-slate-200 sm:text-lg">
              Have the skills, experience, and passion to make a difference? Share
              your profile with us and explore opportunities to grow with
              Empiric.
            </p>

            <div className="mt-8 flex justify-center">
              <HashScrollLink
                href="#application-forms"
                className="group cursor-pointer inline-flex items-center justify-center gap-2.5 rounded-full bg-secondary-700 px-8 py-4 font-heading text-base font-bold text-white shadow-lg shadow-secondary-700/35 transition duration-300 hover:bg-[#d84313] hover:shadow-xl active:scale-[0.98]"
              >
                <span>Submit Your Profile</span>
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
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
