import Image from "next/image";
import { getStats } from "@/data/home";
import StatsCounterGrid from "./StatsCounterGrid";

export default async function StatsSection() {
  const stats = await getStats();

  return (
    <section className="relative overflow-hidden bg-primary-700 py-16 sm:py-20">
      <div className="absolute inset-0">
        <Image src="/images/stats/bg.jpg" alt="" fill className="object-cover" />
        <div className="absolute inset-0 bg-primary-700/90" />
      </div>

      <div className="container relative">
        <StatsCounterGrid stats={stats} />
      </div>
    </section>
  );
}
