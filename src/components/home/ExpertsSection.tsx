import Image from "next/image";
import { getExperts } from "@/data/home";
import PersonGrid from "./PersonGrid";

export default async function ExpertsSection() {
  const experts = await getExperts();
  if (experts.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-white pt-6 pb-16">
      <Image
        src="/images/team/bg-2-star.png"
        alt=""
        width={750}
        height={630}
        unoptimized
        aria-hidden
        className="pointer-events-none absolute top-[24%] -right-25 z-0 h-auto w-75 rotate-[22.7deg] opacity-[0.13] select-none sm:-right-30 sm:w-85 lg:-right-35 lg:w-135"
        style={{ height: "auto" }}
        sizes="400px"
      />

      <div className="relative z-1 mx-auto container px-5 sm:px-8 lg:px-10">
        <h2 className="text-center font-heading text-3xl font-bold tracking-wide text-black sm:text-4xl">
          Meet Our Experts
        </h2>

        <PersonGrid people={experts} variant="experts" />
      </div>
    </section>
  );
}
