import CmsIcon from "@/components/ui/CmsIcon";
import type { PracticeExamBenefit } from "@/types/practice-exams";

const TONE_STYLES = [
  {
    iconBg: "linear-gradient(135deg, #1D59AB 0%, #3B77C9 100%)",
    soft: "rgba(29,89,171,0.1)",
    ring: "group-hover:border-[#1D59AB]/25",
  },
  {
    iconBg: "linear-gradient(135deg, #EA4E1A 0%, #FB820B 100%)",
    soft: "rgba(234,78,26,0.1)",
    ring: "group-hover:border-[#EA4E1A]/25",
  },
  {
    iconBg: "linear-gradient(135deg, #00438E 0%, #1D59AB 100%)",
    soft: "rgba(0,67,142,0.1)",
    ring: "group-hover:border-[#00438E]/25",
  },
  {
    iconBg: "linear-gradient(135deg, #0B7A75 0%, #14B8A6 100%)",
    soft: "rgba(11,122,117,0.1)",
    ring: "group-hover:border-[#0B7A75]/25",
  },
  {
    iconBg: "linear-gradient(135deg, #3B77C9 0%, #60A5FA 100%)",
    soft: "rgba(59,119,201,0.12)",
    ring: "group-hover:border-[#3B77C9]/25",
  },
  {
    iconBg: "linear-gradient(135deg, #B45309 0%, #EA4E1A 100%)",
    soft: "rgba(180,83,9,0.1)",
    ring: "group-hover:border-[#EA4E1A]/25",
  },
] as const;

export default function PracticeExamBenefitsSection({
  eyebrow,
  heading,
  benefits,
}: {
  eyebrow?: string;
  heading?: string;
  benefits: PracticeExamBenefit[];
}) {
  if (!benefits.length) return null;

  return (
    <section className="relative z-0 overflow-hidden bg-white pt-12 pb-12 sm:pt-14 sm:pb-14 lg:pt-28 lg:pb-16">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 50% 40% at 10% 0%, rgba(29,89,171,0.06) 0%, transparent 55%), radial-gradient(ellipse 40% 35% at 90% 100%, rgba(234,78,26,0.05) 0%, transparent 50%)",
        }}
      />

      <div className="container relative">
        {eyebrow ? (
          <p className="text-xs font-bold tracking-[0.16em] text-secondary-700 uppercase sm:text-[13px]">
            {eyebrow}
          </p>
        ) : null}
        {heading ? (
          <h2 className={`max-w-2xl font-heading text-[28px] leading-tight font-bold tracking-tight text-[#0B1B33] sm:text-3xl lg:text-[36px] ${eyebrow ? "mt-2" : ""}`}>
            {heading}
          </h2>
        ) : null}

        <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6 ${eyebrow || heading ? "mt-8 sm:mt-10" : ""}`}>
          {benefits.map((benefit, index) => {
            const tone = TONE_STYLES[index % TONE_STYLES.length];

            return (
              <article
                key={benefit.id}
                className={`group relative overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-[0_8px_28px_rgba(15,23,42,0.05)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_44px_rgba(15,23,42,0.1)] sm:p-6 ${tone.ring}`}
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute -top-12 -right-10 size-32 rounded-full opacity-80 blur-2xl transition duration-300 group-hover:opacity-100"
                  style={{ background: tone.soft }}
                />

                <div className="relative flex items-start gap-3.5">
                  <span
                    className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl text-white shadow-[0_10px_22px_rgba(15,23,42,0.16)]"
                    style={{ backgroundImage: tone.iconBg }}
                  >
                    <CmsIcon icon={benefit.icon} className="size-5" fallback="users" />
                  </span>
                  <div className="min-w-0 pt-0.5">
                    <h3 className="font-heading text-lg font-bold tracking-tight text-[#0B1B33]">
                      {benefit.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#64748B] sm:text-[15px]">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
