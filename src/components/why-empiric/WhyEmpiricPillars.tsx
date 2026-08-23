import HashScrollLink from "@/components/ui/HashScrollLink";
import SectionBadge from "@/components/ui/SectionBadge";

const PILLARS = [
  {
    id: "training",
    title: "Training",
    subtitle: "TBR & NLP-Powered Workshops",
    description: "Immersive live sessions focused on interactive engagement, hands-on simulation, and direct concept retention.",
    tag: "Skill Building",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
        <path d="M6 12v5c3 3 9 3 12 0v-5" />
      </svg>
    ),
    color: "bg-blue-600",
  },
  {
    id: "certification",
    title: "Certification",
    subtitle: "Global Industry Credentials",
    description: "Accredited credentials across SAFe®, Scrum, Kanban, and DevOps recognized by top enterprise employers worldwide.",
    tag: "Validation",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="6" />
        <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
      </svg>
    ),
    color: "bg-secondary-700",
  },
  {
    id: "consulting",
    title: "Consulting",
    subtitle: "Enterprise Transformation",
    description: "Strategic roadmapping and hands-on implementation to streamline delivery, reduce friction, and align business value.",
    tag: "Advisory",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
        <line x1="12" y1="22.08" x2="12" y2="12" />
      </svg>
    ),
    color: "bg-indigo-600",
  },
  {
    id: "mentoring",
    title: "Mentoring",
    subtitle: "1-on-1 Career Direction",
    description: "Direct guidance from seasoned Agile coaches and leadership practitioners to accelerate career transitions.",
    tag: "Personal Growth",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    color: "bg-emerald-600",
  },
  {
    id: "coaching",
    title: "Coaching",
    subtitle: "Sustained Team Agility",
    description: "Embedding cultural shift, servant leadership, and continuous improvement rituals directly inside working teams.",
    tag: "Cultural Shift",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
      </svg>
    ),
    color: "bg-amber-600",
  },
];

export default function WhyEmpiricPillars() {
  return (
    <section className="relative overflow-hidden bg-[#EEF5FF]/60 py-16 sm:py-20 lg:py-28">
      {/* Background radial art */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-40 top-1/2 z-0 size-125 -translate-y-1/2 rounded-full bg-primary-700/5 blur-3xl"
      />

      <div className="container relative z-10">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-14">
          {/* Left Column: Narrative */}
          <div className="lg:col-span-5">
            <SectionBadge variant="outline" className="border-primary-700/30 bg-white text-primary-700">
              Complete Ecosystem
            </SectionBadge>

            <h2 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-[#0B1B33] sm:text-4xl lg:text-5xl">
              From Learning to <br />
              <span className="text-secondary-700">Real-World Impact</span>
            </h2>

            <p className="mt-6 text-base leading-relaxed text-[#475569] sm:text-lg">
              Empiric brings <strong className="text-[#0B1B33]">Training, Certification, Consulting, Mentoring, and Coaching</strong> together
              under one roof. This enables us to support both individual professionals and organizations at different
              stages of their growth and transformation.
            </p>

            <p className="mt-4 text-base leading-relaxed text-[#475569] sm:text-lg">
              Whether you want to upskill, gain certification, develop your team, or drive organizational change,
              our approach focuses on practical knowledge that can be applied beyond the classroom.
            </p>

            {/* Value checklist */}
            <div className="mt-8 space-y-3.5">
              {[
                "Unified single partner for training and enterprise consulting",
                "Cross-functional expertise spanning IT, Engineering & Non-IT",
                "Lifelong community support and post-training mentorship",
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <span className="text-sm font-semibold text-[#0B1B33] sm:text-base">{item}</span>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <HashScrollLink
                href="/#home-courses"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary-700 px-7 py-3.5 font-heading text-sm font-bold text-white shadow-md shadow-primary-700/25 transition hover:bg-primary-700/90 active:scale-[0.98]"
              >
                <span>Explore All Programs</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </HashScrollLink>
            </div>
          </div>

          {/* Right Column: 5 Pillars Stack Cards */}
          <div className="lg:col-span-7">
            <div className="grid gap-3.5 sm:grid-cols-2">
              {PILLARS.map((p, idx) => (
                <div
                  key={p.id}
                  className={`group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary-700/30 hover:shadow-md ${
                    idx === 4 ? "sm:col-span-2 sm:max-w-md sm:mx-auto sm:w-full" : ""
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${p.color} text-white shadow-md transition-transform duration-300 group-hover:scale-105`}>
                      {p.icon}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-heading text-lg font-bold text-[#0B1B33]">{p.title}</h3>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                          {p.tag}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs font-semibold text-primary-700">{p.subtitle}</p>
                      <p className="mt-2 text-xs leading-relaxed text-[#475569] sm:text-sm">
                        {p.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
