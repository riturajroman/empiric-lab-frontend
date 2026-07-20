import Image from "next/image";
import { getExperts } from "@/data/home";
import PersonGrid from "./PersonGrid";

export default async function ExpertsSection() {
  const experts = await getExperts();

  return (
    <section className="relative overflow-x-clip bg-white pt-6 pb-16 sm:pt-8 sm:pb-24">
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

        <PersonGrid people={experts} variant="experts" />
      </div>
    </section>
  );
}
