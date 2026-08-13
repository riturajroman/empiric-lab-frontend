import Image from "next/image";
import HashScrollLink from "@/components/ui/HashScrollLink";
import { ArrowUpRight, Check } from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import type { PageHeroData } from "@/types/page-hero";
import PageStatsBar from "./PageStatsBar";

/**
 * Centralized listing hero (category, resources, …).
 * Layout and styling stay fixed — only `data` (copy + images) changes per page.
 */
export default function PageHeroSection({ data }: { data: PageHeroData }) {
  return (
    <section className="relative z-10 bg-[#EEF5FF]">
      <div className="container pt-8 pb-10 sm:pt-10 sm:pb-12 lg:pt-12 lg:pb-28">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 xl:gap-16">
          <div className="min-w-0">
            <Breadcrumbs items={data.breadcrumbs} />

            <h1 className="mt-5 font-heading text-[28px] leading-[1.15] font-bold tracking-tight text-[#0B1B33] sm:text-4xl sm:leading-[1.12] lg:text-[42px] lg:leading-[1.1]">
              {data.heading}
            </h1>

            <p className="mt-4 max-w-xl text-base leading-7 text-[#1E293B] sm:text-lg sm:leading-8">
              {data.subtext}
            </p>

            <div className="mt-6 flex items-center gap-3">
              <div className="flex items-center">
                {data.enrolled.avatars.map((src, index) =>
                  src ? (
                    <span
                      key={`${src}-${index}`}
                      className="relative size-10 shrink-0 overflow-hidden rounded-full border-2 border-white bg-[#E2E8F0] sm:size-11"
                      style={{
                        marginLeft: index === 0 ? 0 : -12,
                        zIndex: data.enrolled.avatars.length - index,
                      }}
                    >
                      <Image
                        src={src}
                        alt=""
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    </span>
                  ) : null,
                )}
              </div>
              <p className="text-sm font-semibold text-[#0B1B33] sm:text-base">
                {data.enrolled.label}
              </p>
            </div>

            <ul className="mt-7 flex flex-col gap-3.5">
              {data.features.map((feature) => (
                <li key={feature.id} className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex size-5.5 shrink-0 items-center justify-center rounded-full bg-[#22C55E] sm:size-6">
                    <Check className="size-3.5 text-white sm:size-4" strokeWidth={3} />
                  </span>
                  <span className="text-sm leading-6 text-[#1E293B] sm:text-[15px]">
                    {feature.label}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
              <HashScrollLink
                href={data.primaryCta.href}
                className="inline-flex items-center justify-center rounded-lg border-2 border-[#EA4E1A] bg-white px-5 py-3.5 text-center text-sm font-bold text-[#0B1B33] transition hover:bg-[#FFF7F4] sm:px-6 sm:text-base"
              >
                {data.primaryCta.label}
              </HashScrollLink>
              <HashScrollLink
                href={data.secondaryCta.href}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#EA4E1A] px-5 py-3.5 text-center text-sm font-bold text-white transition hover:brightness-105 sm:px-6 sm:text-base"
              >
                {data.secondaryCta.label}
                <ArrowUpRight className="size-4.5 shrink-0" strokeWidth={2.5} />
              </HashScrollLink>
            </div>
          </div>

          <div className="relative w-full">
            {data.heroImage ? (
              <Image
                src={data.heroImage}
                alt={data.heroImageAlt}
                width={1080}
                height={1080}
                priority
                className="h-auto w-full object-cover object-center"
              />
            ) : (
              <div className="aspect-square w-full rounded-2xl bg-[#D7E4F4]" aria-hidden />
            )}
          </div>
        </div>
      </div>

      {/* Mobile: in-flow. Desktop: straddles hero / next section */}
      <div className="relative z-10 -mb-6 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:bottom-0 lg:z-20 lg:mb-0 lg:translate-y-1/2">
        <div className="lg:pointer-events-auto">
          <PageStatsBar stats={data.stats} />
        </div>
      </div>
    </section>
  );
}
