import Image from "next/image";
import type { ConsultingWorkshopData } from "@/types/consulting";
import ConsultingWorkshopActionCard from "./ConsultingWorkshopActionCard";

export default function ConsultingWorkshopSection({ data }: { data: ConsultingWorkshopData }) {
  return (
    <section id="workshop" className="scroll-mt-24 bg-white py-12 sm:py-14 lg:py-16">
      <div className="container">
        <div
          className="relative overflow-hidden rounded-2xl shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)]"
          style={{
            backgroundImage: "linear-gradient(-54.8deg, #004490 22%, #001E40 78%)",
          }}
        >
          <div className="flex flex-col lg:flex-row lg:items-end">
            <div className="flex min-w-0 flex-1 flex-col px-6 py-10 sm:px-10 sm:py-12 lg:max-w-[70%] lg:px-12 lg:pt-12 lg:pb-10">
              <h2 className="font-heading text-[26px] leading-tight font-bold text-white sm:text-4xl lg:text-[40px]">
                {data.heading}
              </h2>
              <p className="mt-6 max-w-2xl text-base leading-7 text-[#D7E2FF] sm:text-lg sm:leading-7">
                {data.description}
              </p>

              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
                {data.actions.map((action) => (
                  <ConsultingWorkshopActionCard key={action.id} action={action} />
                ))}
              </div>
            </div>

            <div className="relative mx-auto h-72 w-full max-w-87 shrink-0 sm:h-90 lg:mx-0 lg:h-105 lg:w-87">
              <Image
                src={data.image}
                alt="SAP transformation workshop consultant"
                fill
                sizes="(max-width: 1024px) 100vw, 348px"
                className="object-contain object-bottom"
                priority={false}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
