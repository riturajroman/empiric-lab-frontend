import Image from "next/image";
import { getClientLogos } from "@/data/home";

const LOGO_WIDTH = 250;

export default async function ClientLogosSection() {
  const logos = await getClientLogos();

  // Repeat enough times so the track stays wider than large viewports,
  // then duplicate the strip for a seamless -50% loop.
  const strip = [...logos, ...logos, ...logos];
  const track = [...strip, ...strip];

  return (
    <section className="bg-white py-10 sm:py-12" aria-label="Trusted by leading companies">
      <div className="group relative overflow-hidden mask-[linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
        <div className="flex w-max animate-logo-marquee items-center gap-10 py-3 sm:gap-14 lg:gap-16 group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          {track.map((logo, index) => (
            <Image
              key={`${logo.id}-${index}`}
              src={logo.src}
              alt={logo.name}
              width={LOGO_WIDTH}
              height={LOGO_WIDTH}
              sizes={`${LOGO_WIDTH}px`}
              className="h-auto shrink-0 object-contain object-center"
              style={{ width: LOGO_WIDTH, height: "auto" }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
