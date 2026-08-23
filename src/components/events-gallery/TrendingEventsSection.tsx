import Breadcrumbs from "@/components/ui/Breadcrumbs";
import FeaturedEventCard from "./FeaturedEventCard";
import type { BreadcrumbItem } from "@/types/breadcrumb";
import type { FeaturedEvent } from "@/types/events-gallery";

type TrendingEventsSectionProps = {
  breadcrumbs: BreadcrumbItem[];
  title: string;
  subtitle: string;
  featured: FeaturedEvent | null;
};

export default function TrendingEventsSection({
  breadcrumbs,
  title,
  subtitle,
  featured,
}: TrendingEventsSectionProps) {
  return (
    <section className="bg-[#F8F9FB] pt-8 pb-12 sm:pt-10 sm:pb-16">
      <div className="container flex flex-col gap-8 sm:gap-10">
        <div className="flex flex-col gap-6">
          <Breadcrumbs items={breadcrumbs} />
          <div className="relative">
            <h1 className="font-heading text-3xl font-bold text-[#0A192F] sm:text-4xl lg:text-[42px]">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-3 text-sm leading-relaxed text-slate-500 sm:text-base max-w-3xl">
                {subtitle}
              </p>
            ) : null}
          </div>
        </div>

        {featured ? <FeaturedEventCard post={featured} /> : null}
      </div>
    </section>
  );
}
