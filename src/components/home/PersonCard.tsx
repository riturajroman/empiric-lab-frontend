import Image from "next/image";
import type { TeamMember } from "@/types/home";

type PersonCardVariant = "team" | "experts";

type PersonCardProps = {
  person: TeamMember;
  variant?: PersonCardVariant;
  onOpen: () => void;
};

/** Matches Figma stadium / dashed halo geometry */
const HALO_RATIO = 257.604 / 374.454;
const FILL_INSET_X = ((257.604 - 233.695) / 2 / 257.604) * 100;
const FILL_INSET_Y = ((374.454 - 349.879) / 2 / 374.454) * 100;

const ARROW =
  "absolute bottom-0 left-1/2 z-20 flex size-[52px] -translate-x-1/2 translate-y-1/2 items-center justify-center rounded-full border-2 border-[#0A0A0A] transition-transform duration-300 group-hover:scale-105 sm:size-[56px]";

export default function PersonCard({ person, variant = "team", onOpen }: PersonCardProps) {
  const isTeam = variant === "team";
  const base = isTeam ? "/images/team" : "/images/experts";
  const highlights = person.highlights.slice(0, 4);

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group relative mx-auto block w-full max-w-80 cursor-pointer overflow-visible text-left sm:max-w-none"
    >
      <div className="relative overflow-visible pt-10 pb-8">
        <div className="relative w-[82%] overflow-visible" style={{ aspectRatio: HALO_RATIO }}>
          <Image
            src={`${base}/decor-shape.svg`}
            alt=""
            fill
            className="pointer-events-none object-contain"
          />

          <div
            className={`absolute rounded-full ${isTeam ? "bg-secondary-300" : "bg-primary-500"}`}
            style={{
              left: `${FILL_INSET_X}%`,
              right: `${FILL_INSET_X}%`,
              top: `${FILL_INSET_Y}%`,
              bottom: `${FILL_INSET_Y}%`,
            }}
          />

          <div
            className="absolute z-1 overflow-hidden"
            style={{
              left: `${FILL_INSET_X - 2}%`,
              right: `${FILL_INSET_X - 2}%`,
              top: "-20%",
              bottom: `${FILL_INSET_Y}%`,
              borderBottomLeftRadius: "9999px",
              borderBottomRightRadius: "9999px",
            }}
          >
            {person.photo ? (
              <Image
                src={person.photo}
                alt={person.name}
                fill
                sizes="(min-width: 1024px) 280px, 60vw"
                className={
                  isTeam
                    ? "origin-bottom scale-[1.12] object-contain object-bottom transition-transform duration-300 group-hover:scale-[1.16]"
                    : "origin-bottom scale-[1.2] object-contain object-bottom transition-transform duration-300 group-hover:scale-[1.24]"
                }
              />
            ) : null}
          </div>

          <div className="absolute top-[52%] left-[48%] z-10 w-[68%] min-w-38 sm:top-[54%] sm:w-[70%]">
            <div className="relative rounded-2xl bg-white px-3 pt-3 pb-7 text-center shadow-[0_2px_10px_rgba(0,0,0,0.12)] sm:rounded-[1.35rem] sm:px-3.5 sm:pt-3.5 sm:pb-8">
              <p className="font-heading text-[14px] leading-[1.2] font-bold text-balance text-secondary-700 sm:text-[15px] lg:text-[16px]">
                {person.name}
              </p>
              <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#444444] sm:text-[12px]">
                {person.currentRole}
              </p>
              <span className="mx-auto mt-1.5 block h-[1.5px] w-[50%] bg-secondary-700" />

              {person.workedWithLabel ? (
                <p className="mt-1.5 text-[10px] leading-snug font-medium text-[#575757] sm:text-[11px]">
                  {person.workedWithLabel}
                </p>
              ) : null}

              {highlights.length > 0 ? (
                <ul className="mt-1.5 space-y-0.5 text-left">
                  {highlights.map((item, index) => (
                    <li
                      key={`${index}-${item}`}
                      className="flex gap-1.5 text-[10px] leading-snug text-[#444444] sm:text-[11px]"
                    >
                      <span
                        className="mt-[0.35em] size-1 shrink-0 rounded-full bg-secondary-700"
                        aria-hidden
                      />
                      <span className="line-clamp-2 min-w-0">{item}</span>
                    </li>
                  ))}
                </ul>
              ) : null}

              <div className={`${ARROW} ${isTeam ? "brand-gradient" : "bg-primary-700"}`}>
                <span className="relative block h-[42%] w-[48%]">
                  <Image
                    src="/images/experts/arrow-icon.svg"
                    alt=""
                    fill
                    sizes="24px"
                    className="object-contain"
                  />
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}
