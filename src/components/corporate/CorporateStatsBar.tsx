import type { CorporateStat } from "@/types/corporate";

export default function CorporateStatsBar({ stats }: { stats: CorporateStat[] }) {
  return (
    <section className="border-t border-[rgba(194,198,212,0.3)] bg-white">
      <div className="container">
        <div className="grid grid-cols-2 gap-6 py-8 sm:grid-cols-3 lg:flex lg:items-center lg:justify-center lg:gap-0 lg:py-8">
          {stats.map((stat, index) => (
            <div
              key={stat.id}
              className={`flex flex-col items-start sm:items-center lg:flex-1 lg:items-center ${
                index > 0 ? "lg:border-l lg:border-[rgba(194,198,212,0.5)]" : ""
              }`}
            >
              <p className="font-heading text-[28px] leading-10 font-bold text-[#00438E] sm:text-[32px]">
                {stat.value}
              </p>
              <p className="text-xs font-semibold tracking-[0.6px] text-[#424752] uppercase">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
