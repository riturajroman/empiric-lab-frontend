import Image from "next/image";
import { getExperts } from "@/data/home";
import PersonCard from "./PersonCard";

export default async function ExpertsSection() {
  const experts = await getExperts();

  return (
    <section className="relative overflow-x-clip bg-white pt-6 pb-16 sm:pt-8 sm:pb-24">
      {/* Restored visible right star — mid-card, lightly cropped on the right */}
      <Image
        src="/images/team/bg-2-star.png"
        alt=""
        width={750}
        height={630}
        unoptimized
        aria-hidden
        className="pointer-events-none absolute top-[24%] right-[-100px] z-0 h-auto w-[300px] rotate-[22.7deg] opacity-[0.13] select-none sm:right-[-120px] sm:w-[340px] lg:right-[-140px] lg:w-[540px]"
        sizes="400px"
      />

      <div className="relative z-1 mx-auto container px-5 sm:px-8 lg:px-10">
        <h2 className="text-center font-heading text-3xl font-bold tracking-wide text-black uppercase sm:text-4xl">
          Meet Our Experts
        </h2>

        <div className="mt-14 grid grid-cols-1 gap-x-6 gap-y-16 sm:mt-16 sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-4 lg:gap-x-4 xl:gap-x-8">
          {experts.map((expert) => (
            <PersonCard key={expert.id} person={expert} variant="experts" />
          ))}
        </div>
      </div>
    </section>
  );
}
