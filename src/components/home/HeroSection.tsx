import Image from "next/image";
import Button from "@/components/ui/Button";
import { getHeroData } from "@/data/home";
import HeroStatBadge from "./HeroStatBadge";

/**
 * Floating badge positions — desktop (lg+) only.
 * Mobile uses a 2×2 grid below the photo.
 */
const DESKTOP_BADGE_CLASS = [
  "hidden lg:flex absolute top-[14%] left-[2%] z-20 w-[201px]",
  "hidden lg:flex absolute top-[28%] right-[2%] z-20 w-[201px]",
  "hidden lg:flex absolute top-[50%] left-[0%] z-20 w-[201px]",
  "hidden lg:flex absolute bottom-[5%] right-[4%] z-20 w-[201px]",
] as const;

export default async function HeroSection() {
  const hero = await getHeroData();
  if (!hero) return null;

  return (
    <section className="relative overflow-hidden bg-[#fff8f4]">
      <div className="absolute inset-0">
        <Image src="/images/hero/hero-bg.jpg" alt="" fill priority className="object-cover" />
        {/* Warm peach overlay from Figma — tints the cool gray diamond pattern */}
        <div className="absolute inset-0 bg-[rgba(255,215,186,0.28)]" />
        {/* Soft radial glow behind the center visual (matches Figma halo) */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_72%,rgba(255,180,140,0.35)_0%,rgba(255,215,186,0.12)_45%,transparent_70%)]" />
      </div>

      {/* Desktop stars beside heading/CTA — +50% size vs previous */}
      <Image
        src="/star.svg"
        alt=""
        width={155}
        height={155}
        className="pointer-events-none absolute top-[26%] left-[12%] z-1 hidden h-auto w-37.5 rotate-[-14deg] lg:block"
        style={{ height: "auto" }}
      />
      <Image
        src="/star.svg"
        alt=""
        width={118}
        height={118}
        className="pointer-events-none absolute top-[16%] right-[9%] z-1 hidden h-auto w-34.5 rotate-18 lg:block"
        style={{ height: "auto" }}
      />

      <div className="container relative">
        <div className="relative z-2 flex flex-col items-center py-8 text-center sm:pt-12 sm:pb-6 lg:pt-14 lg:pb-10">
          <span className="inline-flex items-center justify-center rounded-full border border-white bg-primary-700 px-3 py-1 text-[10px] font-semibold tracking-[0.6px] text-white uppercase sm:px-4 sm:py-1.5 sm:text-xs">
            {hero.eyebrow}
          </span>

          <h1 className="mt-4 max-w-250 font-heading text-[24px] leading-[1.15] font-bold tracking-tight text-balance-tight text-slate-900 uppercase sm:mt-5 sm:text-4xl sm:leading-tight lg:mt-6 lg:text-[48px] lg:leading-13">
            {hero.heading}
          </h1>

          <p className="mt-3 text-sm leading-snug text-slate-500 sm:mt-5 sm:text-base sm:leading-normal lg:mt-6 lg:text-lg">
            {hero.subtext}
          </p>

          <Button
            href={hero.ctaHref}
            className="mt-5 px-8 py-2.5 text-sm sm:mt-7 sm:px-10 sm:py-3 sm:text-base lg:mt-8"
          >
            {hero.ctaLabel}
          </Button>

          <div className="mt-5 flex items-center gap-2 sm:mt-7 sm:gap-3 lg:mt-8">
            <div className="flex items-center">
              {hero.trustedAvatars.map((avatar, index) => (
                <div
                  key={avatar}
                  className="relative size-7 overflow-hidden rounded-full shadow-[0_0_0_2px_white] not-first:-ml-2.5 sm:size-8 sm:not-first:-ml-3"
                  style={{ zIndex: hero.trustedAvatars.length - index }}
                >
                  <Image src={avatar} alt="" fill sizes="32px" className="object-cover" />
                </div>
              ))}
            </div>
            <p className="text-xs font-medium text-slate-600 sm:text-sm">{hero.trustedLabel}</p>
          </div>
        </div>

        {/* mt + image top inset absorb scale-[1.08] upward overflow so head clears trusted row */}
        <div className="relative mx-auto mt-6 w-full max-w-110 sm:mt-8 sm:max-w-160 lg:mt-10 lg:max-w-230">
          <div className="relative aspect-700/600 w-full md:aspect-920/700">
            <div className="pointer-events-none absolute inset-0 z-0 flex items-end justify-center">
              <Image
                src="/images/hero/decor-vector.svg"
                alt=""
                width={920}
                height={700}
                className="h-full w-full object-contain object-bottom"
              />
            </div>

            <div className="absolute inset-x-[12%] top-[8%] bottom-0 z-10 flex items-end justify-center sm:inset-x-[14%] lg:inset-x-[15%]">
              <Image
                src="/images/hero/hero-img.png"
                alt="Smiling student pointing upward while wearing a backpack"
                width={740}
                height={783}
                priority
                sizes="(min-width: 1024px) 600px, (min-width: 640px) 420px, 320px"
                className="h-full w-auto max-w-full origin-bottom scale-[1.08] object-contain object-bottom"
                style={{ width: "auto" }}
              />
            </div>

            {/* Desktop floating badges */}
            {hero.stats.map((stat, index) => (
              <HeroStatBadge key={stat.id} stat={stat} className={DESKTOP_BADGE_CLASS[index]} />
            ))}

            {/* Desktop photo stars — +50% size */}
            <Image
              src="/star.svg"
              alt=""
              width={117}
              height={117}
              className="pointer-events-none absolute top-[44%] right-[-3%] z-15 hidden h-auto w-29.25 rotate-20 lg:block"
              style={{ height: "auto" }}
            />
            <Image
              src="/star.svg"
              alt=""
              width={87}
              height={87}
              className="pointer-events-none absolute bottom-[7%] left-[6%] z-15 hidden h-auto w-21.75 rotate-[-8deg] lg:block"
              style={{ height: "auto" }}
            />

            {/* Mobile stars — only around the photo (never over text) */}
            <Image
              src="/star.svg"
              alt=""
              width={40}
              height={40}
              className="pointer-events-none absolute top-[6%] left-[0%] z-15 h-auto w-8.5 rotate-[-14deg] sm:w-10.5 lg:hidden"
              style={{ height: "auto" }}
            />
            <Image
              src="/star.svg"
              alt=""
              width={36}
              height={36}
              className="pointer-events-none absolute top-[10%] right-[0%] z-15 h-auto w-7.5 rotate-18 sm:w-9.5 lg:hidden"
              style={{ height: "auto" }}
            />
            <Image
              src="/star.svg"
              alt=""
              width={32}
              height={32}
              className="pointer-events-none absolute bottom-[8%] left-[2%] z-15 h-auto w-7 rotate-[-8deg] sm:w-8.5 lg:hidden"
              style={{ height: "auto" }}
            />
            <Image
              src="/star.svg"
              alt=""
              width={32}
              height={32}
              className="pointer-events-none absolute right-[2%] bottom-[6%] z-15 h-auto w-7 rotate-20 sm:w-8.5 lg:hidden"
              style={{ height: "auto" }}
            />
          </div>

          {/* Mobile / tablet — 2×2 badge grid */}
          <div className="mt-4 grid grid-cols-2 gap-3 px-1 sm:mt-5 sm:gap-4 lg:hidden">
            {hero.stats.map((stat) => (
              <HeroStatBadge key={stat.id} stat={stat} compact />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
