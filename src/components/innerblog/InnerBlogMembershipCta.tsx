import Image from "next/image";
import HashScrollLink from "@/components/ui/HashScrollLink";
import type { InnerBlogMembershipCtaData } from "@/types/innerblog";

export default function InnerBlogMembershipCta({ data }: { data: InnerBlogMembershipCtaData }) {
  if (!data.heading && !data.image) return null;

  return (
    <section className="bg-white pb-10 sm:pb-12 lg:pb-14">
      <div className="container overflow-visible">
        <div className="relative overflow-visible rounded-[28px] border border-white bg-[#1A4594] sm:rounded-4xl">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-[28px] sm:rounded-4xl"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 70% 80% at 50% 50%, rgba(45,105,190,0.55), transparent 70%)",
            }}
          />

          <div className="relative flex flex-col items-center gap-6 px-6 pt-12 pb-8 sm:flex-row sm:items-center sm:gap-10 sm:px-10 sm:pt-8 sm:pb-8 lg:gap-14 lg:px-14 lg:pt-9 lg:pb-9">
            {/* Stadium frame — white rim, portrait peeks above the top */}
            <div className="relative h-52.5 w-33 shrink-0 overflow-visible sm:h-57.5 sm:w-36.5 lg:h-62 lg:w-39">
              <div className="absolute inset-x-0 top-[14%] bottom-0 rounded-full border-[2.5px] border-white bg-[#2B63B8]" />

              <div
                className="absolute inset-x-1.25 top-0 bottom-1.25 z-10 overflow-hidden"
                style={{
                  borderBottomLeftRadius: "9999px",
                  borderBottomRightRadius: "9999px",
                }}
              >
              {data.image ? (
                <Image
                  src={data.image}
                  alt={data.imageAlt || data.heading}
                  fill
                  sizes="160px"
                  className="origin-bottom scale-[1.06] object-contain object-bottom"
                  priority={false}
                />
              ) : null}
              </div>

              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-[14%] bottom-0 z-20 rounded-full border-[2.5px] border-white"
              />
            </div>

            <div className="min-w-0 flex-1 text-center sm:pb-1 sm:text-left">
              <h3 className="font-heading text-[22px] leading-[1.2] font-bold text-white sm:text-[26px] lg:text-[30px]">
                {data.heading}
              </h3>
              <p className="mt-2.5 text-[15px] leading-snug font-normal text-white sm:text-base lg:text-lg">
                {data.subtitle}
              </p>
              <HashScrollLink
                href={data.ctaHref}
                className="brand-gradient mt-5 inline-flex cursor-pointer items-center justify-center rounded-full px-7 py-3 text-sm font-bold text-white shadow-[0_6px_18px_rgba(253,51,31,0.3)] transition hover:brightness-105 sm:mt-6 sm:px-8 sm:py-3.5 sm:text-[15px]"
              >
                {data.ctaLabel}
              </HashScrollLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
