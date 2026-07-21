import type { ConsultingServicesTilesData } from "@/types/consulting";
import ConsultingServiceTile from "./ConsultingServiceTile";

export default function ConsultingServicesTiles({ data }: { data: ConsultingServicesTilesData }) {
  return (
    <section
      className="py-12"
      style={{
        backgroundImage: "linear-gradient(249.34deg, #1D59AB 2.57%, #141B34 64.14%)",
      }}
    >
      <div className="container">
        <h2 className="font-heading text-[28px] leading-tight font-bold text-white sm:text-4xl lg:text-[40px]">
          {data.heading}
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-14">
          {data.tiles.map((tile) => (
            <ConsultingServiceTile key={tile.id} tile={tile} />
          ))}
        </div>
      </div>
    </section>
  );
}
