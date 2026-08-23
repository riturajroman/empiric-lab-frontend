import Image from "next/image";
import Link from "next/link";
import HashScrollLink from "@/components/ui/HashScrollLink";
import SectionBadge from "@/components/ui/SectionBadge";
import { CONTACT_FORM_HREF } from "@/lib/contact-href";

const CREDENTIALS = [
  { label: "25+ Years IT & Agile", icon: "lucide:award" },
  { label: "10K+ Professionals Trained", icon: "lucide:users" },
  { label: "12+ Yrs Enterprise Coaching", icon: "lucide:layers" },
  { label: "Ph.D. Management Science", icon: "lucide:graduation-cap" },
];

export default function WhyEmpiricLeadConsultant() {
  return (
    <section className="relative overflow-hidden bg-white py-16 sm:py-20 lg:py-28">
      <div className="container">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center">
          <SectionBadge variant="outline" className="border-[#1D59AB]/30 bg-[#EEF5FF] text-[#1D59AB]">
            Leadership & Vision
          </SectionBadge>
          <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight text-[#0B1B33] sm:text-4xl lg:text-5xl">
            Our Lead <span className="text-secondary-700">Consultant</span>
          </h2>
          <p className="mt-3 text-base text-[#475569] sm:text-lg">
            Guiding enterprise leaders and ambitious professionals with over two decades of hands-on transformation mastery.
          </p>
        </div>

        {/* Lead Consultant Card */}
        <div className="mt-12 overflow-hidden rounded-3xl border border-slate-200/90 bg-linear-to-br from-[#F8FAFC] via-white to-[#EEF5FF]/50 p-6 shadow-[0_12px_40px_rgba(11,27,51,0.06)] sm:p-10 lg:p-12">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left: Founder Portrait & Stats */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="relative">
                {/* Glow ring */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute -inset-4 rounded-3xl bg-linear-to-tr from-secondary-700/20 via-primary-700/20 to-transparent blur-xl opacity-70"
                />

                <div className="relative size-64 sm:size-72 lg:size-80 overflow-hidden rounded-3xl border-4 border-white shadow-2xl bg-slate-100">
                  <Image
                    src="/dr-koti.jpg"
                    alt="Dr. Koti Reddy Bhavanam, Ph.D."
                    fill
                    sizes="(max-width: 640px) 256px, (max-width: 1024px) 288px, 320px"
                    className="object-cover object-top transition duration-500 hover:scale-105"
                    priority
                  />
                </div>

                {/* Floating Experience Badge */}
                <div className="absolute -bottom-4 -right-4 rounded-2xl bg-linear-to-r from-[#0B1B33] to-[#1D59AB] p-3 text-white shadow-xl">
                  <div className="text-xs font-medium text-slate-300">Experience</div>
                  <div className="font-heading text-lg font-bold">25+ Years</div>
                </div>
              </div>

              {/* Badges Grid below photo */}
              <div className="mt-8 grid grid-cols-2 gap-2.5 w-full max-w-sm">
                {CREDENTIALS.map((c, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-slate-200/80 bg-white p-2.5 text-center shadow-xs"
                  >
                    <div className="text-xs font-bold text-[#0B1B33]">{c.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Narrative, Achievements & Manifesto Quote */}
            <div className="lg:col-span-7">
              <span className="inline-block rounded-full bg-secondary-700/10 px-3.5 py-1 text-xs font-bold text-secondary-700">
                Chief Consultant & Founder
              </span>

              <h3 className="mt-3 font-heading text-2xl font-extrabold text-[#0B1B33] sm:text-3xl lg:text-4xl">
                Dr. Koti Reddy Bhavanam, Ph.D.
              </h3>

              <p className="mt-1 text-sm font-semibold text-primary-700 sm:text-base">
                Agile Transformation Leader | Enterprise Coach | Certified Trainer | NLP Practitioner
              </p>

              <div className="mt-5 space-y-4 text-base leading-relaxed text-[#475569]">
                <p>
                  Dr. Koti Reddy Bhavanam is an experienced <strong className="text-[#0B1B33]">Agile transformation leader, trainer, consultant, and coach</strong>,
                  with expertise across Agile, Scrum, Kanban, DevOps, leadership, and organizational transformation.
                </p>
                <p>
                  His practical industry experience and passion for developing people form a strong foundation for
                  Empiric&apos;s training and consulting approach. He has successfully spearheaded large-scale agile transformations
                  at Fortune 100 enterprises including United Technologies, Optum (UnitedHealth Group), and Oracle.
                </p>
              </div>

              {/* Inspiring Highlight Quote */}
              <div className="relative mt-6 rounded-2xl border-l-4 border-secondary-700 bg-[#EEF5FF] p-5 shadow-xs">
                <p className="font-heading text-base font-bold italic text-[#0B1B33] sm:text-lg">
                  &ldquo;Experience that inspires learning. Knowledge that drives transformation.&rdquo;
                </p>
                <p className="mt-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  — The Guiding Philosophy of Empiric
                </p>
              </div>

              {/* Profile Link Button */}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/about-founder"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-secondary-700 px-7 py-3.5 font-heading text-sm font-bold text-white shadow-md shadow-secondary-700/25 transition duration-300 hover:bg-[#d84313] hover:shadow-lg active:scale-[0.98]"
                >
                  <span>Read Full Founder Profile</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </Link>

                <HashScrollLink
                  href={CONTACT_FORM_HREF}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3.5 font-heading text-sm font-semibold text-slate-700 shadow-xs transition hover:border-primary-700 hover:text-primary-700 active:scale-[0.98]"
                >
                  <span>Book a Consultation</span>
                </HashScrollLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
