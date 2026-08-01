import type { ConsultingServiceCardsData } from "@/types/consulting";
import ConsultingServiceCard from "./ConsultingServiceCard";

export default function ConsultingServiceCards({ data }: { data: ConsultingServiceCardsData }) {
  return (
    <section className="bg-white py-12 sm:py-14 lg:py-16">
      <div className="container">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="font-heading text-[28px] leading-tight font-bold tracking-tight text-[#191B24] sm:text-4xl lg:text-[48px] lg:leading-[57.6px] lg:tracking-[-0.96px]">
            {data.heading}
          </h2>
          <p className="mt-2 text-base leading-6 text-[#434656]">{data.description}</p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {data.cards.map((card) => (
            <ConsultingServiceCard key={card.id} card={card} />
          ))}
        </div>
      </div>
    </section>
  );
}
