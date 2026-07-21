import type { ConsultingOutcomesData } from "@/types/consulting";
import ConsultingOutcomeCard from "./ConsultingOutcomeCard";

export default function ConsultingOutcomesSection({ data }: { data: ConsultingOutcomesData }) {
  const productivity = data.cards.find((c) => c.variant === "productivity");
  const modernization = data.cards.find((c) => c.variant === "modernization");
  const resilience = data.cards.find((c) => c.variant === "resilience");
  const predictability = data.cards.find((c) => c.variant === "predictability");

  return (
    <section
      className="py-12"
      style={{
        backgroundImage: "linear-gradient(256.93deg, #1D59AB 2.57%, #141B34 64.14%)",
      }}
    >
      <div className="container">
        <div>
          <p className="text-base tracking-[1.6px] text-white uppercase">{data.eyebrow}</p>
          <h2 className="mt-2 font-heading text-[28px] leading-tight font-bold tracking-tight text-white sm:text-4xl lg:text-[48px] lg:leading-[57.6px] lg:tracking-[-0.96px]">
            {data.heading}
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-5.5">
          {productivity ? <ConsultingOutcomeCard card={productivity} /> : null}
          {modernization ? <ConsultingOutcomeCard card={modernization} /> : null}
          {/* Figma row 2: resilience left (cols 1-6), predictability right (cols 7-12) */}
          {resilience ? <ConsultingOutcomeCard card={resilience} /> : null}
          {predictability ? <ConsultingOutcomeCard card={predictability} /> : null}
        </div>
      </div>
    </section>
  );
}
