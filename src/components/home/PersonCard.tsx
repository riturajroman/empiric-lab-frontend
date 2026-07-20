import Image from "next/image";
import Link from "next/link";
import type { TeamMember } from "@/types/home";

type PersonCardVariant = "team" | "experts";

type PersonCardProps = {
  person: TeamMember;
  variant?: PersonCardVariant;
};

/** Matches Figma stadium / dashed halo geometry */
const HALO_RATIO = 257.604 / 374.454;
const FILL_INSET_X = ((257.604 - 233.695) / 2 / 257.604) * 100;
const FILL_INSET_Y = ((374.454 - 349.879) / 2 / 374.454) * 100;

/**
 * Figma arrow circle is ~46px in a 57px artboard (~1/3 of badge width).
 * We draw a CSS circle (not arrow-btn.svg) so viewBox padding doesn't shrink it.
 */
const ARROW =
  "absolute bottom-0 left-1/2 z-20 flex size-[52px] -translate-x-1/2 translate-y-1/2 items-center justify-center rounded-full border-2 border-[#0A0A0A] transition-transform duration-300 group-hover:scale-105 sm:size-[56px]";

export default function PersonCard({ person, variant = "team" }: PersonCardProps) {
  const isTeam = variant === "team";
  const base = isTeam ? "/images/team" : "/images/experts";
  const [firstName, ...rest] = person.name.split(" ");
  const lastName = rest.join(" ");

  return (
    <Link
      href={person.profileHref}
      className="group relative mx-auto block w-full max-w-[300px] overflow-visible sm:max-w-[320px]"
    >
      {/* pt/pb only for head pop-out + half arrow — keep card height tight */}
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
          </div>

          {/* Badge: bottom padding = half arrow + small gap so logos don't touch */}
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
                {person.role}
              </p>
              <span className="mx-auto mt-2 block h-[1.5px] w-[55%] bg-secondary-700" />
              <p className="mt-1.5 text-[10px] leading-snug text-[#575757] sm:text-[11px]">
                He has worked with
              </p>
              <div className="mt-1.5 mb-1 flex items-center justify-center gap-2">
                {person.companies.map((company) => (
                  <div key={company.id} className="relative h-4 w-10 sm:h-[18px] sm:w-11">
                    <Image
                      src={company.logo}
                      alt={company.name}
                      fill
                      className="object-contain"
                    />
                  </div>
                ))}
              </div>

              <div
                className={`${ARROW} ${isTeam ? "brand-gradient" : "bg-primary-700"}`}
              >
                <Image
                  src="/images/experts/arrow-icon.svg"
                  alt=""
                  width={22}
                  height={18}
                  className="h-[42%] w-[48%]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
