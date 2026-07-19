import Image from "next/image";
import { getStats } from "@/data/home";

export default async function StatsSection() {
  const stats = await getStats();

  return (
    <section className="relative overflow-hidden bg-primary-700 py-16 sm:py-20">
      <div className="absolute inset-0">
        <Image src="/images/stats/bg.jpg" alt="" fill className="object-cover" />
        <div className="absolute inset-0 bg-primary-700/90" />
      </div>

      <div className="container relative">
        <div className="grid grid-cols-1 gap-8 rounded-2xl border-[3px] border-secondary-700 bg-white p-8 shadow-[0px_1px_2px_rgba(0,0,0,0.3),0px_2px_6px_2px_rgba(0,0,0,0.15)] sm:grid-cols-2 sm:p-10 lg:grid-cols-4 lg:gap-10">
          {stats.map((stat) => (
            <div key={stat.id} className="flex items-center gap-4">
              {stat.variant === "outline" ? (
                <Image src={stat.icon} alt="" width={64} height={64} className="size-14 shrink-0 sm:size-16" />
              ) : (
                <span className="brand-gradient flex size-14 shrink-0 items-center justify-center rounded-xl p-2 sm:size-16">
                  <Image src={stat.icon} alt="" width={40} height={40} className="size-full object-contain" />
                </span>
              )}
              <div>
                <p className="font-heading text-3xl font-bold text-primary-700 sm:text-4xl">{stat.value}</p>
                <p className="font-heading text-lg font-bold text-primary-700 sm:text-xl">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
