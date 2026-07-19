import Image from "next/image";
import Link from "next/link";
import type { TeamMember } from "@/types/home";

type PersonCardProps = {
  person: TeamMember;
  variant?: "dashed" | "solid";
};

export default function PersonCard({ person, variant = "dashed" }: PersonCardProps) {
  return (
    <Link href={person.profileHref} className="group relative block">
      <div
        className={`relative mx-auto aspect-299/401 w-full max-w-[300px] rounded-[140px_140px_24px_24px] border-2 border-dashed p-2 ${
          variant === "dashed" ? "border-secondary-700" : "border-primary-700"
        }`}
      >
        <div
          className={`relative size-full overflow-hidden rounded-[130px_130px_18px_18px] ${
            variant === "solid" ? "bg-primary-700" : "bg-transparent"
          }`}
        >
          <Image
            src={person.photo}
            alt={person.name}
            fill
            sizes="300px"
            className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
          />
        </div>
      </div>

      <div className="absolute right-[6%] bottom-[10%] flex w-[62%] flex-col gap-2 rounded-2xl bg-white p-4 pb-8 shadow-[0px_2px_6px_2px_rgba(0,0,0,0.15),0px_1px_2px_rgba(0,0,0,0.3)]">
        <p className="font-bold text-secondary-700">{person.name}</p>
        <p className="border-b border-black/10 pb-2 text-xs text-base-300">{person.role}</p>
        <p className="text-xs text-base-300">He has worked with</p>
        <div className="flex items-center gap-2">
          {person.companies.map((company) => (
            <div key={company.id} className="relative h-5 w-12">
              <Image src={company.logo} alt={company.name} fill className="object-contain object-left" />
            </div>
          ))}
        </div>

        <span className="absolute -bottom-6 left-1/2 flex size-12 -translate-x-1/2 items-center justify-center rounded-full bg-primary-700 text-white shadow-md transition-transform group-hover:translate-x-[-50%] group-hover:scale-110">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M5 12H19M19 12L13 6M19 12L13 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </Link>
  );
}
