import Image from "next/image";
import { ArrowRight } from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import HashScrollLink from "@/components/ui/HashScrollLink";
import DownloadBrochureButton from "@/components/shared/DownloadBrochureButton";
import type { InnerBlogHeroData } from "@/types/innerblog";

export default function InnerBlogHero({ data }: { data: InnerBlogHeroData }) {
  return (
    <section className="relative overflow-hidden py-10 sm:py-12 lg:py-24">
      <Image
        src={data.backgroundImage}
        alt=""
        fill
        priority
        className="object-cover object-center"
        sizes="100vw"
      />
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(180deg, rgba(0, 67, 142, 0.93) 0%, rgba(3, 14, 26, 0.93) 100%)",
        }}
      />

      <div className="container relative">
        <Breadcrumbs items={data.breadcrumbs} variant="light" />

        <h1 className="font-heading mt-5 max-w-3xl text-[28px] leading-[1.15] font-bold text-white sm:mt-6 sm:text-[36px] lg:text-[42px]">
          {data.title}
        </h1>

        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-white/90 sm:mt-5 sm:text-base lg:text-lg lg:leading-relaxed">
          {data.description}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-7 sm:gap-4">
          <HashScrollLink
            href={data.primaryCta.href}
            className="brand-gradient inline-flex cursor-pointer items-center gap-2 rounded-lg px-5 py-3.5 text-sm font-bold text-white shadow-[0_6px_18px_rgba(253,51,31,0.28)] transition hover:brightness-105 sm:px-6 sm:text-[15px]"
          >
            {data.primaryCta.label}
            <ArrowRight className="size-4" strokeWidth={2.5} />
          </HashScrollLink>
          <DownloadBrochureButton
            label={data.brochureCtaLabel}
            resourceTitle={data.brochureResourceTitle}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white bg-transparent px-5 py-3.5 text-sm font-bold text-white transition hover:bg-white/10 sm:px-6 sm:text-[15px]"
          />
        </div>
      </div>
    </section>
  );
}
