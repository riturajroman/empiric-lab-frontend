import { getTeamMembers } from "@/data/home";
import PersonCard from "./PersonCard";

export default async function TeamSection() {
  const team = await getTeamMembers();

  return (
    <section className="bg-white pt-16 pb-24 sm:pt-20 sm:pb-32">
      <div className="container">
        <h2 className="text-center font-heading text-3xl font-bold text-black sm:text-4xl">MEET OUR TEAM</h2>

        <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((member) => (
            <PersonCard key={member.id} person={member} variant="dashed" />
          ))}
        </div>
      </div>
    </section>
  );
}
