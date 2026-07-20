import { Star } from "lucide-react";
import { SiCisco, SiDell, SiIntel, SiSiemens } from "react-icons/si";
import type { IconType } from "react-icons";
import type { CourseTrustBarData, CourseTrustStat } from "@/types/courses";
import { COURSE_ICON_MAP } from "./courseStyles";

type CourseTrustBarProps = {
  data: CourseTrustBarData;
};

const BRAND_ICONS: Record<string, { Icon: IconType; color: string }> = {
  intel: { Icon: SiIntel, color: "#0071C5" },
  dell: { Icon: SiDell, color: "#007DB8" },
  cisco: { Icon: SiCisco, color: "#049FD9" },
  siemens: { Icon: SiSiemens, color: "#009999" },
};

function RatingStars() {
  return (
    <div className="flex items-center gap-0.5" aria-hidden>
      {Array.from({ length: 5 }).map((_, index) => (
        <Star key={index} className="size-3 fill-[#F97316] text-[#F97316]" strokeWidth={0} />
      ))}
    </div>
  );
}

function StatCell({ stat }: { stat: CourseTrustStat }) {
  const Icon = COURSE_ICON_MAP[stat.icon];
  const isGreen = stat.tone === "green";

  return (
    <div className="flex items-center gap-3">
      <span
        className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full ${
          isGreen ? "bg-[#DCFCE7]" : "bg-[#F3E8FF]"
        }`}
      >
        {stat.icon === "live" ? (
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-green-400 opacity-55" />
            <span className="relative inline-flex size-2.5 rounded-full bg-[#16A34A]" />
          </span>
        ) : (
          Icon && (
            <Icon
              className={isGreen ? "size-[18px] text-[#16A34A]" : "size-[18px] text-[#7C3AED]"}
              strokeWidth={2}
              fill={stat.icon === "star" ? "currentColor" : "none"}
            />
          )
        )}
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[15px] font-bold text-[#001533]">{stat.value}</span>
          {stat.showStars && <RatingStars />}
        </div>
        <p className="text-[12px] text-[#64748B]">{stat.label}</p>
      </div>
    </div>
  );
}

export default function CourseTrustBar({ data }: CourseTrustBarProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#EEF2F6] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
      {/* Mobile / tablet */}
      <div className="flex flex-col gap-5 p-4 sm:p-5 lg:hidden">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {data.stats.map((stat) => (
            <StatCell key={stat.id} stat={stat} />
          ))}
        </div>

        <div className="border-t border-[#EEF2F6] pt-4">
          <p className="text-[13px] leading-snug text-[#64748B]">{data.trustedLabel}</p>
          <div className="mt-4 grid grid-cols-4 items-center gap-3">
            {data.logos.map((logo) => {
              const brand = BRAND_ICONS[logo.id];
              if (!brand) return null;
              const { Icon, color } = brand;
              return (
                <div key={logo.id} className="flex items-center justify-center">
                  <Icon
                    title={logo.name}
                    className="h-6 w-auto max-w-full"
                    style={{ color }}
                    aria-label={logo.name}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Desktop — full-width premium distribution */}
      <div className="hidden lg:grid lg:grid-cols-[minmax(150px,1fr)_minmax(150px,1fr)_minmax(120px,0.85fr)_minmax(320px,2.4fr)] lg:items-center">
        {data.stats.map((stat, index) => (
          <div
            key={stat.id}
            className={`flex items-center px-5 py-5 xl:px-6 ${
              index > 0 ? "border-l border-[#EEF2F6]" : ""
            }`}
          >
            <StatCell stat={stat} />
          </div>
        ))}

        <div className="flex h-full min-w-0 items-center gap-5 border-l border-[#EEF2F6] px-5 py-5 xl:gap-6 xl:px-7">
          <p className="w-[140px] shrink-0 text-[12px] leading-snug text-[#64748B] xl:w-[156px] xl:text-[13px]">
            {data.trustedLabel}
          </p>

          <div className="flex min-w-0 flex-1 items-center justify-between gap-4 xl:gap-6">
            {data.logos.map((logo) => {
              const brand = BRAND_ICONS[logo.id];
              if (!brand) return null;
              const { Icon, color } = brand;
              return (
                <div key={logo.id} className="flex flex-1 items-center justify-center">
                  <Icon
                    title={logo.name}
                    className="h-6 w-auto opacity-90 transition hover:opacity-100 xl:h-7"
                    style={{ color }}
                    aria-label={logo.name}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
