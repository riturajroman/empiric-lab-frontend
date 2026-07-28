import Image from "next/image";
import type { HeroBadgeStat } from "@/types/home";

type HeroStatBadgeProps = {
  stat: HeroBadgeStat;
  className?: string;
  compact?: boolean;
};

export default function HeroStatBadge({
  stat,
  className = "",
  compact = false,
}: HeroStatBadgeProps) {
  return (
    <div
      className={`flex items-center border-2 border-primary-700 bg-white shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)] ${
        compact
          ? "gap-2 rounded-xl p-2.5 sm:gap-2.5 sm:p-3"
          : "gap-3 rounded-xl p-3"
      } ${className}`}
    >
      <div
        className={`flex shrink-0 items-center justify-center rounded-lg bg-primary-700 ${
          compact ? "size-10 p-1 sm:size-11 sm:p-1.5" : "size-14 p-1.5"
        }`}
      >
        {stat.icon ? (
          <Image
            src={stat.icon}
            alt=""
            width={40}
            height={40}
            className={compact ? "size-6 sm:size-7" : "size-10"}
          />
        ) : null}
      </div>
      <div className="min-w-0">
        <p
          className={`font-heading font-bold whitespace-nowrap text-black ${
            compact ? "text-sm sm:text-base" : "text-lg"
          }`}
        >
          {stat.value}
        </p>
        <p
          className={`whitespace-nowrap text-base-300 ${
            compact ? "text-[10px] sm:text-xs" : "text-xs"
          }`}
        >
          {stat.label}
        </p>
      </div>
    </div>
  );
}
