import type { ConsultingValuePropositionData } from "@/types/consulting";

export default function ConsultingValueProposition({
  data,
}: {
  data: ConsultingValuePropositionData;
}) {
  return (
    <section className="bg-white py-10 sm:py-12 lg:py-14">
      <div className="container">
        <h2 className="font-heading text-[28px] leading-tight font-bold text-black sm:text-4xl lg:text-[40px]">
          {data.heading}
        </h2>
        <p className="mt-6 text-base leading-normal font-medium text-black">{data.description}</p>
      </div>
    </section>
  );
}
