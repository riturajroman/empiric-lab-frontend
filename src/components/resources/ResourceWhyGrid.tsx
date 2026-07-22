import {
  Award,
  BookOpen,
  BriefcaseBusiness,
  CalendarDays,
  Handshake,
  Layers,
  Mic2,
  Network,
  Rocket,
  Sparkles,
  Target,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { ResourceWhyItem } from "@/types/resources-shared";

const ICON_MAP: Record<ResourceWhyItem["icon"], LucideIcon> = {
  award: Award,
  briefcase: BriefcaseBusiness,
  users: Users,
  sparkles: Sparkles,
  target: Target,
  handshake: Handshake,
  calendar: CalendarDays,
  mic: Mic2,
  layers: Layers,
  rocket: Rocket,
  book: BookOpen,
  network: Network,
};

const TONES = [
  {
    accent: "#1D59AB",
    soft: "rgba(29,89,171,0.1)",
    iconBg: "linear-gradient(145deg, #00438E 0%, #1D59AB 100%)",
  },
  {
    accent: "#EA4E1A",
    soft: "rgba(234,78,26,0.1)",
    iconBg: "linear-gradient(145deg, #EA4E1A 0%, #FB820B 100%)",
  },
  {
    accent: "#00438E",
    soft: "rgba(0,67,142,0.1)",
    iconBg: "linear-gradient(145deg, #0B3A6E 0%, #3B77C9 100%)",
  },
  {
    accent: "#C2410C",
    soft: "rgba(194,65,12,0.1)",
    iconBg: "linear-gradient(145deg, #B45309 0%, #EA4E1A 100%)",
  },
] as const;

/**
 * Shared 2–4 column “why / benefits” grid used across resource pages.
 */
export default function ResourceWhyGrid({
  eyebrow,
  heading,
  subtext,
  items,
  tone = "white",
}: {
  eyebrow: string;
  heading: string;
  subtext: string;
  items: ResourceWhyItem[];
  tone?: "white" | "muted";
}) {
  return (
    <section
      className={`relative z-0 overflow-hidden pt-12 pb-12 sm:pt-14 sm:pb-14 lg:pt-28 lg:pb-16 ${
        tone === "white" ? "bg-white" : "bg-[#F8F9FB]"
      }`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 55% 45% at 8% 0%, rgba(29,89,171,0.07) 0%, transparent 55%), radial-gradient(ellipse 45% 40% at 92% 100%, rgba(234,78,26,0.06) 0%, transparent 50%)",
        }}
      />

      <div className="container relative">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-bold tracking-[0.16em] text-secondary-700 uppercase sm:text-[13px]">
            {eyebrow}
          </p>
          <h2 className="mt-2 font-heading text-[28px] leading-tight font-bold tracking-tight text-[#0B1B33] sm:text-3xl lg:text-[36px]">
            {heading}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#64748B] sm:text-base">
            {subtext}
          </p>
        </div>

        <div
          className={`mt-9 grid grid-cols-1 gap-4 sm:mt-11 sm:grid-cols-2 sm:gap-5 ${
            items.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"
          }`}
        >
          {items.map((item, index) => {
            const Icon = ICON_MAP[item.icon];
            const palette = TONES[index % TONES.length];

            return (
              <article
                key={item.id}
                className="group relative overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white/90 p-6 text-center shadow-[0_10px_32px_rgba(15,23,42,0.05)] transition duration-300 hover:-translate-y-1 hover:border-[#D7E4F4] hover:shadow-[0_20px_48px_rgba(15,23,42,0.1)]"
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 top-0 h-1 opacity-90"
                  style={{
                    backgroundImage: `linear-gradient(90deg, ${palette.accent}, transparent 85%)`,
                  }}
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute -top-16 left-1/2 size-36 -translate-x-1/2 rounded-full blur-2xl"
                  style={{ background: palette.soft }}
                />

                <span
                  className="relative mx-auto inline-flex size-14 items-center justify-center rounded-2xl text-white shadow-[0_12px_28px_rgba(15,23,42,0.18)]"
                  style={{ backgroundImage: palette.iconBg }}
                >
                  <Icon className="size-6" strokeWidth={2} />
                </span>

                <h3
                  className="relative mt-5 font-heading text-lg font-bold tracking-tight"
                  style={{ color: palette.accent }}
                >
                  {item.title}
                </h3>
                <p className="relative mt-2 text-sm leading-relaxed text-[#64748B]">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
