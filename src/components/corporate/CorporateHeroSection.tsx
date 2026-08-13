import Image from "next/image";
import HashScrollLink from "@/components/ui/HashScrollLink";
import type { CorporateHeroData } from "@/types/corporate";
import CorporateAudienceCard from "./CorporateAudienceCard";

export default function CorporateHeroSection({ data }: { data: CorporateHeroData }) {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0">
        <Image
          src={data.backgroundImage}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at 100% 0%, rgba(255,96,43,0.45) 0%, rgba(179,99,73,0.22) 45%, transparent 70%), linear-gradient(180deg, rgba(0,67,142,0.84) 0%, rgba(1,40,84,0.84) 50%, rgba(3,14,26,0.84) 100%)",
          }}
        />
      </div>

      <div className="container relative py-10 sm:py-12 lg:py-14">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 xl:gap-16">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-xl border border-white bg-white/20 px-4 py-1.5">
              <span className="size-2 rounded-xl bg-white" aria-hidden />
              <span className="text-[11px] font-bold tracking-[1.1px] text-white uppercase">
                {data.eyebrow}
              </span>
            </span>

            <h1 className="mt-4 font-heading text-[28px] leading-[1.15] font-bold tracking-tight text-white uppercase sm:text-4xl sm:leading-[1.1] lg:text-[45px] lg:leading-13 lg:tracking-[-1.44px]">
              <span className="block">{data.headingLine1}</span>
              <span className="block text-[#FE6431]">{data.headingLine2}</span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-7 font-medium text-[#E5E2E1] sm:text-lg sm:leading-8">
              {data.subtext}
            </p>

            <div className="mt-5 flex flex-wrap gap-2.5 sm:gap-3">
              {data.badges.map((badge) => (
                <span
                  key={badge.id}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-4 py-2 text-sm text-white shadow-[0_8px_32px_rgba(0,0,0,0.1)] backdrop-blur-md sm:px-5"
                >
                  <Image
                    src={badge.icon}
                    alt=""
                    width={22}
                    height={22}
                    className="h-4 w-auto object-contain"
                  />
                  {badge.label}
                </span>
              ))}
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
              <HashScrollLink
                href={data.primaryCta.href}
                className="inline-flex items-center justify-center gap-3 rounded-lg bg-[#FE6431] px-5 py-3.5 font-heading text-base font-bold text-white transition hover:brightness-105 sm:px-6 sm:py-4 sm:text-lg"
              >
                {data.primaryCta.label}
                <Image
                  src={data.primaryCta.icon}
                  alt=""
                  width={16}
                  height={16}
                  className="size-4 object-contain"
                />
              </HashScrollLink>
              <HashScrollLink
                href={data.secondaryCta.href}
                className="inline-flex items-center justify-center gap-3 rounded-lg border-2 border-white/20 bg-white/5 px-5 py-3.5 font-heading text-base font-bold text-white backdrop-blur-[2px] transition hover:bg-white/10 sm:px-6 sm:py-4 sm:text-lg"
              >
                {data.secondaryCta.label}
                <Image
                  src={data.secondaryCta.icon}
                  alt=""
                  width={16}
                  height={16}
                  className="size-4 object-contain"
                />
              </HashScrollLink>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-118.75 lg:mx-0 lg:justify-self-end">
            <div
              className="pointer-events-none absolute -top-12 -right-12 size-64 rounded-full bg-[rgba(0,63,225,0.2)] blur-[50px]"
              aria-hidden
            />
            <div
              className="pointer-events-none absolute -bottom-12 -left-12 size-64 rounded-full bg-[rgba(48,6,233,0.2)] blur-[50px]"
              aria-hidden
            />

            <div className="relative flex flex-col gap-4">
              <div className="self-start">
                <div className="inline-flex items-center gap-4 rounded-4xl border border-white/10 bg-white/13 p-4 backdrop-blur-[6px] sm:p-4.25">
                  <span className="inline-flex size-10 items-center justify-center rounded-full bg-[#2F5BFF]">
                    <Image
                      src={data.audienceHeadingIcon}
                      alt=""
                      width={20}
                      height={20}
                      className="size-5 object-contain"
                    />
                  </span>
                  <span className="font-heading text-xl font-semibold tracking-tight text-white sm:text-2xl">
                    {data.audienceHeading}
                  </span>
                </div>
              </div>

              {data.audiences.map((card) => (
                <CorporateAudienceCard key={card.id} card={card} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
