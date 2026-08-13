import Image from "next/image";
import { ChevronRight } from "lucide-react";
import HashScrollLink from "@/components/ui/HashScrollLink";
import type { CategoryMentorshipCtaData } from "@/types/category";

export default function CategoryMentorshipCta({
  data,
}: {
  data: CategoryMentorshipCtaData;
}) {
  return (
    <section className="bg-[#F8F9FB]">
      <div className="container">
        <div
          className="relative overflow-hidden rounded-[20px] shadow-[0_16px_40px_rgba(8,28,64,0.22)] sm:rounded-3xl"
          style={{
            backgroundImage:
              "linear-gradient(105deg, #0B1F3F 0%, #00438E 48%, #1D59AB 100%)",
          }}
        >
          {/* Geometric texture — left side */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 w-[42%] opacity-40"
            style={{
              backgroundImage: `
                linear-gradient(135deg, transparent 40%, rgba(0,0,0,0.25) 40.5%, transparent 41%),
                linear-gradient(155deg, transparent 55%, rgba(0,0,0,0.18) 55.5%, transparent 56%),
                linear-gradient(115deg, transparent 68%, rgba(0,0,0,0.22) 68.5%, transparent 69%)
              `,
            }}
          />

          <div className="relative flex flex-col items-center gap-6 px-5 py-8 sm:px-8 sm:py-9 lg:min-h-55 lg:flex-row lg:items-center lg:gap-8 lg:px-10 lg:py-0 xl:gap-10 xl:px-12">
            {/* Person cutout */}
            <div className="relative h-44 w-40 shrink-0 sm:h-52 sm:w-48 lg:h-60 lg:w-50 xl:h-65 xl:w-55">
              <Image
                src={data.image}
                alt={data.imageAlt}
                fill
                sizes="(min-width: 1280px) 220px, (min-width: 1024px) 200px, 192px"
                className="object-contain object-bottom"
                priority={false}
              />
            </div>

            {/* Copy */}
            <div className="min-w-0 flex-1 text-center lg:py-8 lg:text-left">
              <h2 className="font-heading text-[22px] leading-tight font-bold text-white sm:text-[26px] lg:text-[28px] xl:text-[30px]">
                {data.titleBefore}
                <span className="relative inline-block">
                  {data.titleHighlight}
                  <svg
                    aria-hidden
                    className="pointer-events-none absolute -bottom-1 left-0 w-full"
                    viewBox="0 0 180 10"
                    fill="none"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M2 7C40 3.5 90 2 178 6.5"
                      stroke="#EA4E1A"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                {data.titleAfter}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/90 sm:text-[15px] lg:mt-3.5 lg:text-base">
                {data.description}
              </p>
            </div>

            {/* CTA */}
            <div className="shrink-0 pb-1 lg:py-8">
              <HashScrollLink
                href={data.ctaHref}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white px-6 py-3 text-[15px] font-semibold text-white transition hover:bg-white/10 sm:px-7 sm:py-3.5 sm:text-base"
              >
                {data.ctaLabel}
                <ChevronRight className="size-4.5" strokeWidth={2.25} />
              </HashScrollLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
