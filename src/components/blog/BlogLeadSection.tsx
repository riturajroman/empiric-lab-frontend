import CmsIcon from "@/components/ui/CmsIcon";
import BlogQueryForm from "./BlogQueryForm";
import type { BlogLeadSectionData } from "@/types/blog";

const glassCard =
  "rounded-2xl border border-white/20 bg-white/10 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-md sm:p-5";

const glowCard =
  "rounded-2xl border border-white/15 bg-linear-to-b from-[#5B9FE8]/55 to-[#1D59AB]/35 backdrop-blur-sm";

function LeadStatIcon({
  icon,
  fallback,
}: {
  icon?: string;
  fallback: "users" | "shield" | "globe";
}) {
  return (
    <span className="inline-flex size-9 items-center justify-center rounded-lg bg-[#D6E8FF] sm:size-10">
      <CmsIcon
        icon={icon}
        fallback={fallback}
        className="size-4.5 text-primary-700 sm:size-5"
        strokeWidth={2.25}
      />
    </span>
  );
}

export default function BlogLeadSection({ data }: { data: BlogLeadSectionData }) {
  const trained = data.stats.find((s) => s.id === "members");
  const success = data.stats.find((s) => s.id === "satisfaction");
  const countries = data.stats.find((s) => s.id === "countries");

  return (
    <section className="bg-[#F8F9FB] pb-12 sm:pb-16 lg:pb-20">
      <div className="container">
        <div
          className="relative overflow-hidden rounded-[20px] px-4 py-6 sm:rounded-3xl sm:px-6 sm:py-8 lg:px-8 lg:py-9"
          style={{
            background:
              "radial-gradient(ellipse 80% 70% at 35% 20%, #1A4A8A 0%, #0B1E3B 55%, #071628 100%)",
          }}
        >
          <div className="relative grid grid-cols-1 items-center gap-6 lg:grid-cols-2 lg:gap-8">
            <div className="min-w-0">
              <h2 className="font-heading text-[26px] leading-tight font-bold tracking-tight text-white sm:text-[32px] lg:text-[36px]">
                {data.heading}
              </h2>

              <div className="mt-5 grid grid-cols-3 grid-rows-2 gap-2.5 sm:mt-6 sm:gap-3">
                <div className={`${glassCard} col-span-2 row-start-1`}>
                  <LeadStatIcon icon={trained?.icon} fallback="users" />
                  <p className="mt-3 font-heading text-[28px] leading-none font-bold text-white sm:text-[34px]">
                    {trained?.value ?? "3,00,000+"}
                  </p>
                  <p className="mt-1.5 text-sm text-white/80">{trained?.label ?? "Professionals Trained"}</p>
                </div>

                <div className={`${glowCard} row-span-1 row-start-1 min-h-30 sm:min-h-35`} aria-hidden />
                <div className={`${glowCard} row-start-2 min-h-27.5 sm:min-h-32`} aria-hidden />

                <div className={`${glassCard} row-start-2`}>
                  <LeadStatIcon icon={success?.icon} fallback="shield" />
                  <p className="mt-3 font-heading text-[24px] leading-none font-bold text-white sm:text-[28px]">
                    {success?.value ?? "100%"}
                  </p>
                  <p className="mt-1.5 text-sm text-white/80">{success?.label ?? "Success Rate"}</p>
                </div>

                <div className={`${glassCard} row-start-2`}>
                  <LeadStatIcon icon={countries?.icon} fallback="globe" />
                  <p className="mt-3 font-heading text-[24px] leading-none font-bold text-white sm:text-[28px]">
                    {countries?.value ?? "100+"}
                  </p>
                  <p className="mt-1.5 text-sm text-white/80">{countries?.label ?? "Countries"}</p>
                </div>
              </div>
            </div>

            <div className="min-w-0">
              <BlogQueryForm data={data.form} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
