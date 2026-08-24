import Image from "next/image";
import { getTrainingPartners } from "@/data/home";

const LOGO_HEIGHT = 91;

export default async function TrainingPartnersSection() {
  const partners = await getTrainingPartners();
  if (partners.length === 0) return null;

  // Repeat so the track stays wider than large viewports, then duplicate for a seamless -50% loop.
  const strip = [...partners, ...partners, ...partners];
  const track = [...strip, ...strip];

  return (
    <section className="relative overflow-hidden bg-white pb-20">
      <div className="container text-center">
        <h2 className="mx-auto max-w-4xl font-heading text-2xl font-bold text-black sm:text-[32px]">
          Official Training Partner of the World&apos;s Most Trusted Governing Bodies
        </h2>
      </div>

      <div
        className="group relative mt-12 overflow-hidden mask-[linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]"
        aria-label="Official training partners"
      >
        <div className="flex w-max animate-logo-marquee items-center gap-10 py-3 sm:gap-14 lg:gap-16 group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          {track.map((partner, index) => (
            <div
              key={`${partner.id}-${index}`}
              className="relative h-22.75 w-27.5 shrink-0 sm:w-30"
            >
              <Image
                src={partner.logo}
                alt={partner.name}
                fill
                sizes="120px"
                className="object-contain object-center"
                style={{ maxHeight: LOGO_HEIGHT }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
