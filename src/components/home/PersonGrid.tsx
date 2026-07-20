"use client";

import { useState } from "react";
import type { TeamMember } from "@/types/home";
import PersonCard from "./PersonCard";
import PersonDetailModal from "./PersonDetailModal";

type PersonGridProps = {
  people: TeamMember[];
  variant: "team" | "experts";
};

export default function PersonGrid({ people, variant }: PersonGridProps) {
  const [selected, setSelected] = useState<TeamMember | null>(null);

  return (
    <>
      <div
        className={
          variant === "team"
            ? "mt-14 grid grid-cols-1 gap-x-6 gap-y-16 sm:mt-16 sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-4 lg:gap-x-4"
            : "mt-14 grid grid-cols-1 gap-x-6 gap-y-16 sm:mt-16 sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-4 lg:gap-x-4 xl:gap-x-8"
        }
      >
        {people.map((person) => (
          <PersonCard
            key={person.id}
            person={person}
            variant={variant}
            onOpen={() => setSelected(person)}
          />
        ))}
      </div>

      <PersonDetailModal
        person={selected}
        variant={variant}
        onClose={() => setSelected(null)}
      />
    </>
  );
}
