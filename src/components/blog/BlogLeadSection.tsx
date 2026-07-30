import CmsIcon from "@/components/ui/CmsIcon";
import BlogQueryForm from "./BlogQueryForm";
import type { BlogLeadSectionData, BlogLeadStat, GeneralEnquiryContext } from "@/types/blog";

const glassCard =
  "rounded-2xl border border-white/20 bg-white/10 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-md sm:p-5";

function LeadStatIcon({ icon }: { icon?: string }) {
  return (
    <span className="inline-flex size-9 items-center justify-center rounded-lg bg-[#D6E8FF] sm:size-10">
      <CmsIcon
        icon={icon}
        fallback="users"
        className="size-4.5 text-primary-700 sm:size-5"
        strokeWidth={2.25}
      />
    </span>
  );
}

function StatCard({
  stat,
  featured = false,
}: {
  stat: BlogLeadStat;
  featured?: boolean;
}) {
  return (
    <div className={glassCard}>
      <LeadStatIcon icon={stat.icon} />
      <p
        className={`mt-3 font-heading leading-none font-bold text-white ${
          featured ? "text-[28px] sm:text-[34px]" : "text-[22px] sm:text-[26px]"
        }`}
      >
        {stat.value}
      </p>
      <p className="mt-1.5 text-sm text-white/80">{stat.label}</p>
    </div>
  );
}

export default function BlogLeadSection({
  data,
  context,
}: {
  data: BlogLeadSectionData;
  context: GeneralEnquiryContext;
}) {
  const stats = (data.stats ?? []).filter(
    (s) => (s.value && s.value.trim()) || (s.label && s.label.trim()),
  );
  const featured = stats[0];
  const remainder = stats.slice(1);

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
              {data.heading ? (
                <h2 className="font-heading text-[26px] leading-tight font-bold tracking-tight text-white sm:text-[32px] lg:text-[36px]">
                  {data.heading}
                </h2>
              ) : null}

              {stats.length > 0 ? (
                <div className={`grid grid-cols-3 gap-2.5 sm:gap-3 ${data.heading ? "mt-5 sm:mt-6" : ""}`}>
                  {featured ? (
                    <div className={remainder.length > 0 ? "col-span-2" : "col-span-3"}>
                      <StatCard stat={featured} featured />
                    </div>
                  ) : null}
                  {remainder.map((stat, index) => (
                    <StatCard key={`${stat.id}-${index}`} stat={stat} />
                  ))}
                </div>
              ) : null}
            </div>

            <div className="min-w-0">
              <BlogQueryForm data={data.form} context={context} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
