import type { ConsultingFrameworkData } from "@/types/consulting";
import ConsultingFrameworkCard from "./ConsultingFrameworkCard";

export default function ConsultingFrameworkSection({ data }: { data: ConsultingFrameworkData }) {
  return (
    <section className="bg-white py-12 sm:py-14 lg:py-16">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-[28px] leading-tight font-bold text-[#00438E] sm:text-4xl lg:text-[40px]">
            {data.heading}
          </h2>
          <p className="mt-2 text-base font-medium text-[#424752]">{data.description}</p>
        </div>

        <div className="mx-auto mt-8 grid max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {data.stages.map((stage) => (
            <ConsultingFrameworkCard key={stage.id} stage={stage} />
          ))}
        </div>
      </div>
    </section>
  );
}
