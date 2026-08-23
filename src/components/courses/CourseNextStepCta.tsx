import Image from "next/image";
import type { CourseNextStepCtaData } from "@/types/courses";
import HashScrollLink from "@/components/ui/HashScrollLink";
import { CONTACT_FORM_HREF } from "@/lib/contact-href";
import { ORANGE_GRADIENT } from "./courseBodyStyles";

export default function CourseNextStepCta({ data }: { data: CourseNextStepCtaData }) {
  const primaryLabel = data.primaryCta?.label || "View Upcoming Batch";
  const primaryHref = data.primaryCta?.href || "#batches";
  const secondaryLabel = "Talk to Advisor";
  const secondaryHref = CONTACT_FORM_HREF;

  return (
    <section className="relative overflow-visible bg-gray-50 py-10">
      <div className="container overflow-visible">
        <div
          className="relative overflow-visible rounded-[22px] shadow-[0_16px_48px_rgba(8,28,64,0.35)] sm:rounded-3xl lg:min-h-60 xl:min-h-70"
          style={{
            backgroundImage:
              "linear-gradient(90deg, #0B1F3F 0%, #0F3A7A 42%, #1A56C3 100%)",
          }}
        >
          <div className="relative z-10 flex flex-col gap-8 px-7 py-8 sm:px-10 sm:py-9 lg:min-h-60 lg:flex-row lg:items-center lg:gap-6 lg:px-12 lg:py-8 lg:pr-72 xl:min-h-70 xl:gap-8 xl:px-14 xl:pr-88">
            <div className="min-w-0 flex-1 lg:max-w-xl xl:max-w-2xl">
              <p className="font-heading text-sm font-bold tracking-[0.06em] text-[#FF8A56] uppercase sm:text-base">
                {data.eyebrow}
              </p>
              <h2 className="mt-1.5 font-heading text-[26px] leading-[1.12] font-bold text-white sm:text-[30px] lg:text-[32px] xl:text-[34px]">
                {data.titleBefore}
                <span className="text-[#FF6C38]">{data.titleHighlight}</span>
                {data.titleAfter}
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed font-medium text-white/90 sm:mt-3.5 sm:text-[15px] lg:text-base">
                {data.description}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-5 sm:gap-6 lg:gap-7">
              <div
                className="hidden h-28 w-px shrink-0 bg-linear-to-b from-transparent via-white/55 to-transparent lg:block"
                aria-hidden
              />
              <div className="flex w-full max-w-58 flex-col gap-3 sm:max-w-none sm:flex-row lg:w-58 lg:max-w-58 lg:flex-col">
                <HashScrollLink
                  href={primaryHref}
                  className={`inline-flex h-12.5 items-center justify-center rounded-[10px] px-5 text-center text-[15px] font-bold sm:text-base ${ORANGE_GRADIENT}`}
                >
                  {primaryLabel}
                </HashScrollLink>
                <HashScrollLink
                  href={secondaryHref}
                  className="inline-flex h-12.5 items-center justify-center rounded-[10px] border border-secondary-700 bg-white px-5 text-center text-[15px] font-bold text-secondary-700 transition hover:bg-secondary-700/5 sm:text-base"
                >
                  {secondaryLabel}
                </HashScrollLink>
              </div>
            </div>
          </div>

          <div className="pointer-events-none absolute right-0 bottom-0 z-20 hidden h-85.25 w-71.5 lg:block xl:right-0 xl:h-99 xl:w-83.5">
            <Image
              src={data.image}
              alt={data.imageAlt}
              fill
              sizes="(min-width: 1280px) 334px, 286px"
              className="object-contain object-bottom"
              priority={false}
            />
          </div>

          <div className="relative z-20 mx-auto -mb-1 h-62 w-52 sm:h-66 sm:w-56 lg:hidden">
            <Image
              src={data.image}
              alt={data.imageAlt}
              fill
              sizes="228px"
              className="object-contain object-bottom"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
