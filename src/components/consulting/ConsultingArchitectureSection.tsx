import Image from "next/image";
import type { ConsultingDiagramSectionData } from "@/types/consulting";

export default function ConsultingArchitectureSection({
  data,
}: {
  data: ConsultingDiagramSectionData;
}) {
  return (
    <section className="bg-white pb-10 sm:pb-12 lg:pb-14">
      <div className="container">
        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <div className="relative mx-auto w-full overflow-hidden rounded-xl bg-white lg:min-w-0">
            <Image
              src={data.image}
              alt={data.imageAlt}
              width={2572}
              height={1726}
              className="mx-auto h-auto w-full object-contain"
              priority={false}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
