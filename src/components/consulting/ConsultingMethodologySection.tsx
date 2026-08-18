import Image from "next/image";
import type { ConsultingDiagramSectionData } from "@/types/consulting";

export default function ConsultingMethodologySection({
  data,
}: {
  data: ConsultingDiagramSectionData;
}) {
  return (
    <section id="methodology" className="scroll-mt-24 bg-white py-10 sm:py-12 lg:py-14">
      <div className="container">
        <div className="overflow-x-auto">
          <div className="relative mx-auto overflow-hidden rounded-xl">
            <Image
              src={data.image}
              alt={data.imageAlt}
              width={1280}
              height={776}
              className="h-auto w-full object-contain"
            />
            {data.isPlaceholder ? (
              <p className="sr-only">
                Diagram placeholder — replace `/images/consulting/diagrams/methodology.png` when
                the final artwork is ready.
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
