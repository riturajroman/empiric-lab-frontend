import SectionBadge from "@/components/ui/SectionBadge";

const STEPS = [
  {
    step: "01",
    name: "Learn",
    subtitle: "Knowledge Foundation",
    description: "Build the right knowledge through expert-led, outcome-focused programs and neuroscience-backed TBR delivery.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    ),
    tone: "blue",
    color: "from-[#1D59AB] to-[#3B77C9]",
    badgeBg: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    step: "02",
    name: "Practice",
    subtitle: "Simulations & Exercises",
    description: "Experience concepts through interactive activities, real-time exercises, peer discussions, and practical scenarios.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 2 7 12 12 22 7 12 2" />
        <polyline points="2 17 12 22 22 17" />
        <polyline points="2 12 12 17 22 12" />
      </svg>
    ),
    tone: "indigo",
    color: "from-indigo-600 to-indigo-800",
    badgeBg: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  {
    step: "03",
    name: "Apply",
    subtitle: "Workplace Execution",
    description: "Take the learning back to your workplace and apply it directly to real business challenges and delivery bottlenecks.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
    tone: "orange",
    color: "from-secondary-700 to-[#FF8A56]",
    badgeBg: "bg-orange-50 text-secondary-700 border-orange-200",
  },
  {
    step: "04",
    name: "Transform",
    subtitle: "Sustained Evolution",
    description: "Create lasting improvements in people, teams, and organizations that compound value and resilience over time.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      </svg>
    ),
    tone: "emerald",
    color: "from-emerald-600 to-teal-700",
    badgeBg: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
];

export default function WhyEmpiricApproach() {
  return (
    <section className="relative overflow-hidden bg-linear-to-b from-[#F8F9FB] to-white py-16 sm:py-20 lg:py-28">
      <div className="container">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center">
          <SectionBadge variant="outline" className="border-secondary-700/30 bg-secondary-700/5 text-secondary-700">
            Our Pedagogical Framework
          </SectionBadge>
          <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight text-[#0B1B33] sm:text-4xl lg:text-5xl">
            Our <span className="text-primary-700">Approach</span>
          </h2>
          <p className="mt-3 text-base text-[#475569] sm:text-lg">
            A 4-stage continuous progression designed to take you from foundational concepts to measurable organizational mastery.
          </p>
        </div>

        {/* 4 Steps Grid */}
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, idx) => (
            <div
              key={s.step}
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-primary-700/30 hover:shadow-xl"
            >
              {/* Top Row: Step badge & Icon */}
              <div>
                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center rounded-xl border px-3 py-1 font-heading text-xs font-black tracking-wider ${s.badgeBg}`}>
                    STAGE {s.step}
                  </span>
                  <div className={`flex size-12 items-center justify-center rounded-2xl bg-linear-to-br ${s.color} text-white shadow-md transition-transform duration-300 group-hover:scale-110`}>
                    {s.icon}
                  </div>
                </div>

                <div className="mt-6">
                  <h3 className="font-heading text-2xl font-black text-[#0B1B33]">
                    {s.name}
                  </h3>
                  <p className="mt-0.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                    {s.subtitle}
                  </p>
                  <p className="mt-3.5 text-sm leading-relaxed text-[#475569]">
                    {s.description}
                  </p>
                </div>
              </div>

              {/* Step indicator footer */}
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-400 group-hover:text-primary-700 transition-colors">
                <span>Step {idx + 1} of 4</span>
                <span className="font-heading font-bold text-slate-300 group-hover:text-primary-700">→</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
