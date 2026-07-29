import CmsIcon from "@/components/ui/CmsIcon";
import type { PageHeroStat } from "@/types/page-hero";

const NAMED_TONE_CLASS: Record<string, string> = {
  green: "text-[#22C55E]",
  amber: "text-[#EAB308]",
  pink: "text-[#EC4899]",
  blue: "text-[#3B82F6]",
};

function resolveTone(tone: string): { className: string; color?: string } {
  const key = (tone || "blue").trim();
  if (NAMED_TONE_CLASS[key]) return { className: NAMED_TONE_CLASS[key] };
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(key)) return { className: "", color: key };
  return { className: NAMED_TONE_CLASS.blue };
}

export default function PageStatsBar({ stats }: { stats: PageHeroStat[] }) {
  return (
    <div className="px-4">
      <div className="container">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-6 rounded-3xl border border-black/5 bg-white px-6 py-6 shadow-[0_12px_40px_rgba(15,23,42,0.1)] sm:gap-4 sm:px-10 sm:py-7 lg:grid-cols-4 lg:gap-2 lg:rounded-full lg:px-12">
          {stats.map((stat) => {
            const tone = resolveTone(stat.tone);
            return (
              <div
                key={stat.id}
                className="flex flex-col items-center gap-2 text-center sm:flex-row sm:items-center sm:gap-3 sm:text-left lg:justify-center"
              >
                <span className={tone.className || undefined} style={tone.color ? { color: tone.color } : undefined}>
                  <CmsIcon
                    icon={stat.icon}
                    fallback="user"
                    className="size-7 shrink-0 sm:size-8"
                    strokeWidth={1.75}
                  />
                </span>
                <div className="min-w-0">
                  <p className="font-heading text-lg font-bold text-[#0F172A] sm:text-xl">{stat.value}</p>
                  <p className="text-xs text-[#64748B] sm:text-sm">{stat.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
