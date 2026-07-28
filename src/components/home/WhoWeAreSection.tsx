import Image from "next/image";
import type { ReactNode } from "react";
import Button from "@/components/ui/Button";
import SectionBadge from "@/components/ui/SectionBadge";
import WhoWeAreDescription from "@/components/home/WhoWeAreDescription";
import { getWhoWeAreData } from "@/data/home";

/**
 * Leaf shape from Figma who-we-are.jpg:
 * large top-left + bottom-right, nearly sharp top-right + bottom-left.
 */
const LEAF =
  "rounded-tl-[120px] rounded-tr-[10px] rounded-br-[120px] rounded-bl-[10px] sm:rounded-tl-[150px] sm:rounded-br-[150px] lg:rounded-tl-[170px] lg:rounded-br-[170px]";

/**
 * Both portraits share identical frame size (measured from who-we-are.jpg).
 * Collage reference: 494×457px → each photo ≈ 46% × 76.4%.
 */
const PHOTO =
  "absolute z-10 h-[76.4%] w-[46%] overflow-hidden bg-[#b0b0b0] shadow-[0_18px_40px_rgba(0,0,0,0.25)]";

function FeatureCheckIcon() {
  return (
    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary-700">
      <svg width="12" height="10" viewBox="0 0 12 10" fill="none" aria-hidden>
        <path
          d="M1 5.2L4.2 8.5L11 1.5"
          stroke="white"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function PerkCard({
  icon,
  title,
  subtitle,
  className,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  className?: string;
}) {
  return (
    <div
      className={`absolute z-30 flex h-[18.5%] max-h-22.5 min-h-16 w-[43%] max-w-55 items-center gap-2.5 rounded-full bg-white py-1.5 pr-4 pl-1.5 shadow-[0_10px_28px_rgba(0,0,0,0.16)] sm:gap-3 sm:pr-5 sm:pl-2 ${className ?? ""}`}
    >
      <span className="flex aspect-square h-[78%] shrink-0 items-center justify-center rounded-full bg-[#F1EBFF]">
        {icon}
      </span>
      <span className="min-w-0 text-left leading-[1.1] text-[#141219]">
        <span className="block font-heading text-[13px] font-bold tracking-wide uppercase sm:text-sm">
          {title}
        </span>
        <span className="block truncate text-[13px] sm:text-sm">{subtitle}</span>
      </span>
    </div>
  );
}

export default async function WhoWeAreSection() {
  const data = await getWhoWeAreData();
  if (!data) return null;

  const bestMentors = data.perks[0];
  const videoLessons = data.perks[1];

  return (
    <section className="relative overflow-hidden bg-primary-700 py-14 sm:py-16 lg:py-20">
      <div className="absolute inset-0">
        <Image
          src="/images/whoweare/bg.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center opacity-35"
        />
        <div className="absolute inset-0 bg-primary-700/88" />
      </div>

      <div className="relative mx-auto grid container gap-4 px-5 sm:px-8 md:grid-cols-2 md:px-10">
        {/*
          Pixel-mapped from frontend/who-we-are.jpg (equal photo frames):
          Bottom  left 7.7%  top 23.2%
          Top     left 46.2% top 0.4%   + white border
          BEST    left 0.4%  top 13.6%
          VIDEO   left 56.7% top 80.1%
        */}
        <div className="relative mx-auto aspect-494/457 w-full">
          {/* Bottom-left photo */}
          {data.images.secondary ? (
            <div className={`${PHOTO} top-[23.2%] left-[7.7%] z-10 ${LEAF}`}>
              <Image
                src={data.images.secondary}
                alt="Instructor thinking while holding notebooks"
                fill
                sizes="(min-width: 1024px) 240px, 46vw"
                className="object-cover object-[center_12%]"
              />
            </div>
          ) : null}

          {/* Top-right photo — same size, white border */}
          {data.images.primary ? (
            <div
              className={`${PHOTO} top-[0.4%] left-[46.15%] z-20 border-[5px] border-white sm:border-[6px] ${LEAF}`}
            >
              <Image
                src={data.images.primary}
                alt="Instructor holding books and a coffee cup"
                fill
                sizes="(min-width: 1024px) 240px, 46vw"
                className="object-cover object-center"
              />
            </div>
          ) : null}

          {bestMentors ? (
            <PerkCard
              icon={
                <span className="relative block size-5.5">
                  <Image
                    src={bestMentors.icon}
                    alt=""
                    fill
                    sizes="22px"
                    className="object-contain"
                  />
                </span>
              }
              title={bestMentors.title}
              subtitle={bestMentors.subtitle}
              className="top-[4%] left-[7%]"
            />
          ) : null}

          {videoLessons ? (
            <PerkCard
              icon={
                <span className="relative block size-5.5">
                  <Image
                    src={videoLessons.icon || "/images/whoweare/icon-video-1.svg"}
                    alt=""
                    fill
                    sizes="22px"
                    className="object-contain"
                  />
                </span>
              }
              title={videoLessons.title}
              subtitle={videoLessons.subtitle}
              className="top-[80.1%] left-[50.7%]"
            />
          ) : null}
        </div>

        <div className="flex flex-col items-start gap-5 text-white sm:gap-6">
          {data.eyebrow ? (
            <SectionBadge variant="solid" className="uppercase">
              {data.eyebrow}
            </SectionBadge>
          ) : null}

          <div className="flex flex-col gap-3 sm:gap-4">
            {data.heading ? (
              <h2 className="font-heading text-[1.875rem] leading-[1.15] font-bold tracking-wide sm:text-4xl lg:text-[2.5rem]">
                {data.heading}
              </h2>
            ) : null}
            <WhoWeAreDescription paragraphs={data.paragraphs} />
          </div>

          {data.features.length > 0 ? (
            <div className="flex w-full flex-col gap-3 sm:gap-4">
              {data.featuresHeading ? (
                <h3 className="font-heading text-lg leading-snug font-semibold tracking-wide sm:text-xl">
                  {data.featuresHeading}
                </h3>
              ) : null}
              <ul className="grid w-full grid-cols-1 gap-y-3">
                {data.features.map((feature) => (
                  <li key={feature.id} className="flex items-start gap-2.5 text-base sm:items-center sm:text-lg">
                    <FeatureCheckIcon />
                    <span>{feature.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {data.ctaLabel ? (
            <Button href={data.ctaHref} className="mt-1">
              {data.ctaLabel}
            </Button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
