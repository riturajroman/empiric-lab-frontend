import Image from "next/image";
import { getTrainingPartners } from "@/data/home";

export default async function TrainingPartnersSection() {
  const partners = await getTrainingPartners();

  return (
    <section className="bg-white pb-20 sm:pb-24">
      <div className="container text-center">
        <h2 className="font-heading text-2xl font-bold text-black sm:text-[32px]">
          Official Training Partner of the World&apos;s Most Trusted Governing Bodies
        </h2>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-6 sm:gap-10">
          {partners.map((partner) =>
            partner.logo ? (
              <div key={partner.id} className="relative h-[91px] w-[95px]">
                <Image src={partner.logo} alt={partner.name} fill className="object-contain" />
              </div>
            ) : (
              <div
                key={partner.id}
                className="flex h-[91px] w-[95px] items-center justify-center rounded-2xl border border-black/10 bg-[#f8f9ff] p-2 text-center text-xs font-bold text-primary-700"
              >
                {partner.name}
              </div>
            )
          )}
        </div>
      </div>
    </section>
  );
}
