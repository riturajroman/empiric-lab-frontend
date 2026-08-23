import SectionBadge from "@/components/ui/SectionBadge";

const REASONS = [
  {
    id: "nlp",
    number: "01",
    title: "Use of NLP Techniques",
    highlight: "Neuro-Linguistic Programming",
    description:
      "Use of NLP (Neuro-Linguistic Programming) techniques in training leads to highly effective delivery, better engagement, and a more impactful learning experience.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a7 7 0 0 0-7 7c0 2.38 1.19 4.47 3 5.74V17a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-2.26c1.81-1.27 3-3.36 3-5.74a7 7 0 0 0-7-7z" />
        <path d="M9 21h6" />
      </svg>
    ),
    badge: "Cognitive Acceleration",
    gradient: "from-[#1D59AB]/10 to-[#1D59AB]/[0.02]",
    border: "group-hover:border-[#1D59AB]/40",
    iconBg: "bg-[#1D59AB] text-white shadow-md shadow-[#1D59AB]/20",
    accentTone: "text-[#1D59AB]",
  },
  {
    id: "tbr",
    number: "02",
    title: "Training from the Back of the Room",
    highlight: "TBR Interactive Delivery",
    description:
      "Our overall training delivery is based on TBR (Training from the Back of the Room), a renowned approach designed to make training highly interactive, engaging, and impactful.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    badge: "Participant-Centered",
    gradient: "from-secondary-700/10 to-secondary-700/[0.02]",
    border: "group-hover:border-secondary-700/40",
    iconBg: "bg-secondary-700 text-white shadow-md shadow-secondary-700/20",
    accentTone: "text-secondary-700",
  },
  {
    id: "outcome",
    number: "03",
    title: "Outcome-Based Training",
    highlight: "Targeted Milestones",
    description:
      "Our training is tied to specific outcomes, so participants and organizations know what to expect and what they can achieve by the end of the program.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <circle cx="12" cy="12" r="6" />
        <circle cx="12" cy="12" r="2" />
      </svg>
    ),
    badge: "Measurable Results",
    gradient: "from-emerald-500/10 to-emerald-500/[0.02]",
    border: "group-hover:border-emerald-500/40",
    iconBg: "bg-emerald-600 text-white shadow-md shadow-emerald-600/20",
    accentTone: "text-emerald-600",
  },
  {
    id: "consulting",
    number: "04",
    title: "Result-Oriented Consulting",
    highlight: "Strategic Alignment",
    description:
      "Our consulting engagements are focused on clearly defined objectives, ensuring that the desired outcomes of each engagement are effectively addressed and delivered.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
      </svg>
    ),
    badge: "Enterprise Impact",
    gradient: "from-amber-500/10 to-amber-500/[0.02]",
    border: "group-hover:border-amber-500/40",
    iconBg: "bg-amber-600 text-white shadow-md shadow-amber-600/20",
    accentTone: "text-amber-600",
  },
  {
    id: "non-it",
    number: "05",
    title: "Agile Implementation in Non-IT",
    highlight: "Cross-Industry Adaptation",
    description:
      "We take Agile beyond traditional technology environments, helping non-IT teams and organizations adopt Agile principles to improve adaptability, collaboration, and business outcomes.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
      </svg>
    ),
    badge: "Universal Agile",
    gradient: "from-indigo-500/10 to-indigo-500/[0.02]",
    border: "group-hover:border-indigo-500/40",
    iconBg: "bg-indigo-600 text-white shadow-md shadow-indigo-600/20",
    accentTone: "text-indigo-600",
  },
  {
    id: "practical",
    number: "06",
    title: "Practical Industry Expertise",
    highlight: "Field-Tested Wisdom",
    description:
      "Our programs are backed by experienced professionals who understand real-world organizational challenges and bring practical insights into every training and consulting engagement.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
    badge: "Practitioner Led",
    gradient: "from-rose-500/10 to-rose-500/[0.02]",
    border: "group-hover:border-rose-500/40",
    iconBg: "bg-[#0B1B33] text-white shadow-md shadow-[#0B1B33]/20",
    accentTone: "text-[#0B1B33]",
  },
];

export default function WhyEmpiricReasons() {
  return (
    <section className="bg-white py-16 sm:py-20 lg:py-28">
      <div className="container">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center">
          <SectionBadge variant="outline" className="border-secondary-700/30 bg-secondary-700/5 text-secondary-700">
            Differentiators
          </SectionBadge>
          <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight text-[#0B1B33] sm:text-4xl lg:text-5xl">
            Reasons To Choose <span className="text-secondary-700">Empiric</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#475569] sm:text-lg">
            How our unique pedagogy, human-centered neuroscience methods, and cross-functional agile frameworks
            deliver measurable transformation for teams and enterprises.
          </p>
        </div>

        {/* 6-Grid Reasons Showcase */}
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {REASONS.map((item) => (
            <div
              key={item.id}
              className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-linear-to-b ${item.gradient} p-7 shadow-[0_4px_24px_rgba(11,27,51,0.04)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_16px_40px_rgba(11,27,51,0.09)] ${item.border}`}
            >
              {/* Top Row: Icon & Numbering */}
              <div>
                <div className="flex items-center justify-between">
                  <div className={`flex size-13 items-center justify-center rounded-2xl ${item.iconBg} transition-transform duration-300 group-hover:scale-105`}>
                    {item.icon}
                  </div>
                  <span className="font-heading text-2xl font-black tracking-tight text-slate-300 transition-colors duration-300 group-hover:text-slate-500">
                    {item.number}
                  </span>
                </div>

                <div className="mt-5">
                  <span className={`inline-block text-xs font-bold uppercase tracking-wider ${item.accentTone}`}>
                    {item.badge}
                  </span>
                  <h3 className="mt-1.5 font-heading text-xl font-bold text-[#0B1B33] transition-colors duration-200 group-hover:text-primary-700">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base">
                    {item.description}
                  </p>
                </div>
              </div>

              {/* Bottom Subtle Accent Bar */}
              <div className="mt-6 pt-4 border-t border-slate-100/80 flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>The Empiric Standard</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="opacity-0 transition-all duration-300 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 text-secondary-700">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
