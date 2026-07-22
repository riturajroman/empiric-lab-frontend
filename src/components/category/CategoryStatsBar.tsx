import { Building2, Globe, User, Users } from "lucide-react";
import type { CategoryStat } from "@/types/category";

const ICON_MAP = {
  user: User,
  users: Users,
  building: Building2,
  globe: Globe,
} as const;

const TONE_CLASS: Record<CategoryStat["tone"], string> = {
  green: "text-[#22C55E]",
  amber: "text-[#EAB308]",
  pink: "text-[#EC4899]",
  blue: "text-[#3B82F6]",
};

export default function CategoryStatsBar({ stats }: { stats: CategoryStat[] }) {
  return (
    <div className="px-4">
      <div className="container">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-6 rounded-3xl border border-black/5 bg-white px-6 py-6 shadow-[0_12px_40px_rgba(15,23,42,0.1)] sm:gap-4 sm:px-10 sm:py-7 lg:grid-cols-4 lg:gap-2 lg:rounded-full lg:px-12">
          {stats.map((stat) => {
            const Icon = ICON_MAP[stat.icon];
            return (
              <div
                key={stat.id}
                className="flex flex-col items-center gap-2 text-center sm:flex-row sm:items-center sm:gap-3 sm:text-left lg:justify-center"
              >
                <Icon
                  className={`size-7 shrink-0 sm:size-8 ${TONE_CLASS[stat.tone]}`}
                  strokeWidth={1.75}
                />
                <div className="min-w-0">
                  <p className="font-heading text-lg font-bold text-[#0F172A] sm:text-xl">
                    {stat.value}
                  </p>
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
