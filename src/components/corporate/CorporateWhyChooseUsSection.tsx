import Image from "next/image";
import type { CorporateWhyChooseUsData } from "@/types/corporate";
import CorporateCorePromiseBar from "./CorporateCorePromiseBar";
import CorporateWhyCard from "./CorporateWhyCard";

export default function CorporateWhyChooseUsSection({
  data,
}: {
  data: CorporateWhyChooseUsData;
}) {
  return (
    <section className="relative overflow-hidden py-12 sm:py-14 lg:py-16">
      <div className="absolute inset-0">
        <Image
          src={data.backgroundImage}
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-[rgba(255,230,222,0.2)]" />
      </div>

      <div className="container relative">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-bold tracking-[1.2px] text-[#AE3100] uppercase">
            {data.eyebrow}
          </p>
          <h2 className="mt-3 font-heading text-[26px] leading-tight font-bold tracking-tight text-[#00438E] uppercase sm:text-4xl lg:text-[48px] lg:leading-13 lg:tracking-[-1.44px]">
            {data.heading}
          </h2>
          <p className="mt-4 text-sm font-medium text-[#424752] sm:text-base">
            {data.description}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:mt-12 lg:grid-cols-3 lg:gap-6">
          {data.cards.map((card) => (
            <CorporateWhyCard key={card.id} card={card} />
          ))}
        </div>

        <div className="mt-8 sm:mt-10 lg:mt-12">
          <CorporateCorePromiseBar promise={data.promise} />
        </div>
      </div>
    </section>
  );
}
