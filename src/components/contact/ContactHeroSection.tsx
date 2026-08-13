import Image from "next/image";
import HashScrollLink from "@/components/ui/HashScrollLink";
import type { ContactHeroData } from "@/types/contact";

export default function ContactHeroSection({ data }: { data: ContactHeroData }) {
  return (
    <section className="relative overflow-hidden bg-[#04153A]">
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-0 size-130 -translate-y-1/2 rounded-full bg-[#1C59AA]/25 blur-[100px]"
      />

      <div className="container relative py-14 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:pb-6 xl:gap-16">
          <div className="min-w-0">
            <p className="text-xs font-bold tracking-[1.4px] text-secondary-700 uppercase sm:text-[13px]">
              {data.eyebrow}
            </p>

            <h1 className="mt-4 max-w-xl font-heading text-[32px] leading-[1.12] font-bold tracking-tight text-white sm:text-4xl sm:leading-[1.1] lg:text-[44px] lg:leading-[1.08]">
              {data.heading}
            </h1>

            <p className="mt-5 max-w-lg text-base leading-7 text-white/80 sm:text-lg sm:leading-8">
              {data.subtext}
            </p>

            <div className="mt-8 flex flex-wrap gap-2.5 sm:gap-3">
              {data.pills.map((pill) => (
                <HashScrollLink
                  key={pill}
                  href="#enquiry"
                  className="inline-flex items-center rounded-full border border-white/35 px-4 py-2 text-sm font-medium text-white transition hover:border-white/60 hover:bg-white/5 sm:px-5"
                >
                  {pill}
                </HashScrollLink>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md pb-10 lg:mx-0 lg:max-w-none lg:justify-self-end lg:pb-6">
            <div className="relative aspect-4/3 overflow-hidden rounded-[28px] sm:rounded-4xl">
              <Image
                src={data.image}
                alt={data.imageAlt}
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 480px"
                className="object-cover object-[center_20%]"
              />
            </div>

            <div className="absolute -bottom-4 left-4 right-4 max-w-xs rounded-2xl border-l-4 border-[#F5B400] bg-white px-5 py-4 shadow-[0_12px_40px_rgba(0,0,0,0.18)] sm:-bottom-5 sm:left-6 sm:right-auto sm:px-6 sm:py-5">
              <p className="font-heading text-base font-bold text-[#0B1B33] sm:text-lg">
                {data.floatingCard.title}
              </p>
              <p className="mt-1 text-sm leading-6 text-[#64748B]">
                {data.floatingCard.description}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
