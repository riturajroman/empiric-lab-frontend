import Image from "next/image";
import Link from "next/link";
import type { ConsultingHeroData } from "@/types/consulting";

export default function ConsultingHeroSection({ data }: { data: ConsultingHeroData }) {
  return (
    <section
      className="relative overflow-hidden pb-16 pt-12 sm:pb-20 sm:pt-16 lg:pb-32 lg:pt-24"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 70% 65% at 70% 30%, #1D59AB 0%, #193A70 35%, #162B52 52.5%, #141B34 70%)",
      }}
    >
      <div className="container relative">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-12">
          <div className="min-w-0 flex-1 pt-0.5">
            <span className="inline-flex rounded-xl bg-[#D7E2FF] px-4 py-1">
              <span className="text-[11px] font-medium tracking-[0.55px] text-[#001B40] uppercase">
                {data.eyebrow}
              </span>
            </span>

            <h1 className="mt-6 font-heading text-[28px] leading-[1.1] font-bold tracking-tight text-white uppercase sm:text-4xl sm:leading-[1.08] lg:text-[48px] lg:leading-13 lg:tracking-[-1.44px]">
              {data.heading}
            </h1>

            <p className="mt-6 max-w-xl text-base leading-normal font-medium text-[#C3C3C3]">
              {data.subtext}
            </p>

            <div className="mt-6 flex flex-col gap-4 pt-6 sm:flex-row sm:flex-wrap sm:gap-6">
              <Link
                href={data.primaryCta.href}
                className="brand-gradient inline-flex items-center justify-center rounded px-6 py-6 text-center font-heading text-base font-bold text-white transition hover:brightness-105 sm:px-6 sm:text-lg"
              >
                {data.primaryCta.label}
              </Link>
              <Link
                href={data.secondaryCta.href}
                className="inline-flex items-center justify-center rounded border border-white/40 bg-transparent px-6 py-6 text-center font-heading text-base font-bold text-white transition hover:bg-white/10 sm:min-w-60 sm:text-lg"
              >
                {data.secondaryCta.label}
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-119.75 shrink-0 lg:mx-0">
            <div className="overflow-hidden rounded-3xl border border-[#C2C6D4] bg-[#FCF9F8] p-px shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)]">
              <div className="relative aspect-square w-full overflow-hidden rounded-2xl sm:aspect-4/5 lg:aspect-479/500">
                <Image
                  src={data.image}
                  alt="SAP transformation consulting workshop"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 479px"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="absolute -bottom-6 -left-3 z-10 rounded-2xl border border-[#C2C6D4] bg-[#E5E2E1] p-6 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),0_2px_4px_-2px_rgba(0,0,0,0.1)] sm:-left-6">
              <div className="flex items-center gap-2">
                <span className="relative size-6.5 shrink-0 overflow-hidden sm:h-6.67 sm:w-5.33">
                  <Image src={data.stat.icon} alt="" fill className="object-contain" />
                </span>
                <div>
                  <p className="text-[11px] leading-4 font-medium text-[#424752]">{data.stat.label}</p>
                  <p className="text-xl leading-7 font-bold text-[#00438E]">{data.stat.value}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
