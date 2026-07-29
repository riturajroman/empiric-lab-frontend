"use client";

import Image from "next/image";
import type { PlacementPartnerLogo } from "@/types/placements";

const LOGO_BOX = "relative h-20 w-[250px] shrink-0";

/**
 * Logo marquee — same UI pattern as home ClientLogosSection,
 * but props-driven so placements can use its own partner set.
 */
export default function LogoMarqueeSection({
  logos,
  eyebrow,
  heading,
  ariaLabel = "Placement partners",
}: {
  logos: PlacementPartnerLogo[];
  eyebrow?: string;
  heading?: string;
  ariaLabel?: string;
}) {
  if (logos.length === 0) return null;

  const strip = [...logos, ...logos, ...logos];
  const track = [...strip, ...strip];

  return (
    <section className="bg-white py-10 sm:py-12" aria-label={ariaLabel}>
      <div className="container mb-6 text-center sm:mb-8">
        {eyebrow ? (
          <p className="text-xs font-bold tracking-[0.16em] text-secondary-700 uppercase sm:text-[13px]">
            {eyebrow}
          </p>
        ) : null}
        {heading ? (
          <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight text-[#0B1B33] sm:text-3xl">
            {heading}
          </h2>
        ) : null}
      </div>
      <div className="group relative overflow-hidden mask-[linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
        <div className="flex w-max animate-logo-marquee items-center gap-10 py-3 sm:gap-14 lg:gap-16 group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          {track.map((logo, index) => (
            <div key={`${logo.id}-${index}`} className={LOGO_BOX}>
              <Image
                src={logo.src}
                alt={logo.name}
                fill
                sizes="250px"
                className="object-contain object-center"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
