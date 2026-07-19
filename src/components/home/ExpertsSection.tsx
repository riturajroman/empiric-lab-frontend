import { getExperts } from "@/data/home";
import PersonCard from "./PersonCard";

export default async function ExpertsSection() {
  const experts = await getExperts();

  return (
    <section className="bg-white pb-24 sm:pb-32">
      <div className="container">
        <h2 className="text-center font-heading text-3xl font-bold text-black sm:text-4xl">MEET OUR EXPERTS</h2>

        <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">
          {experts.map((expert) => (
            <PersonCard key={expert.id} person={expert} variant="solid" />
          ))}
        </div>
      </div>
    </section>
  );
}
