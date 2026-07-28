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

/** One logo visible in the badge frame at a time */
const LOGO_FRAME = "h-5 w-[4.5rem] sm:h-6 sm:w-20";
const LOGO_GAP = "gap-5 sm:gap-6";

export default function PersonCard({ person, variant = "team", onOpen }: PersonCardProps) {
  const isTeam = variant === "team";
  const base = isTeam ? "/images/team" : "/images/experts";
  const [firstName, ...rest] = person.name.split(" ");
  const lastName = rest.join(" ");
  const logoTrack = [...person.companies, ...person.companies];

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group relative mx-auto block w-full max-w-75 cursor-pointer overflow-visible text-left sm:max-w-[320px]"
    >
      <div className="relative overflow-visible pt-10 pb-8">
        <div className="relative w-[80%] overflow-visible" style={{ aspectRatio: HALO_RATIO }}>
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
                sizes="(min-width: 1024px) 240px, 55vw"
                className={
                  isTeam
                    ? "origin-bottom scale-[1.12] object-contain object-bottom transition-transform duration-300 group-hover:scale-[1.16]"
                    : "origin-bottom scale-[1.2] object-contain object-bottom transition-transform duration-300 group-hover:scale-[1.24]"
                }
              />
            ) : null}
          </div>

          <div className="absolute top-[38%] left-[50%] z-10 w-[58%]">
            <div className="relative rounded-[1.15rem] bg-white px-3 pt-3 pb-9 text-center shadow-[0_2px_8px_rgba(0,0,0,0.12)] sm:rounded-3xl sm:px-3.5 sm:pt-3.5 sm:pb-10">
              <p className="font-heading text-[15px] leading-[1.12] font-bold text-secondary-700 sm:text-[16px]">
                {firstName}
                {lastName ? (
                  <>
                    <br />
                    {lastName}
                  </>
                ) : null}
              </p>
              <p className="mt-1.5 text-[11px] leading-snug text-[#444444] sm:text-[12px]">
                {person.currentRole}
              </p>
              <span className="mx-auto mt-2 block h-[1.5px] w-[55%] bg-secondary-700" />
              <p className="mt-1.5 text-[10px] leading-snug text-[#575757] sm:text-[11px]">
                {person.workedWithLabel}
              </p>

              {/* One logo in frame; seamless auto-scroll; pauses on card hover */}
              <div className={`mx-auto mt-1.5 mb-1 overflow-hidden ${LOGO_FRAME}`}>
                <div
                  className={`flex w-max animate-person-logo-marquee items-center ${LOGO_GAP} group-hover:[animation-play-state:paused] motion-reduce:animate-none`}
                >
                  {logoTrack.map((company, index) => (
                    <div
                      key={`${company.id}-${index}`}
                      className={`relative shrink-0 ${LOGO_FRAME}`}
                    >
                      <Image
                        src={company.logo}
                        alt={company.name}
                        fill
                        sizes="80px"
                        className="object-contain object-center p-0.5"
                      />
                    </div>
                  ))}
                </div>
              </div>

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
