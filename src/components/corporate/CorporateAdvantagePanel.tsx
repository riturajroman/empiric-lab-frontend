import Image from "next/image";
import HashScrollLink from "@/components/ui/HashScrollLink";
import type { CorporateBuiltAroundData } from "@/types/corporate";

export default function CorporateAdvantagePanel({
  advantage,
}: {
  advantage: CorporateBuiltAroundData["advantage"];
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-[#00438E] p-6 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] sm:p-8">
      <Image
        src={advantage.decorImage}
        alt=""
        width={197}
        height={190}
        className="pointer-events-none absolute right-0 bottom-0 h-40 w-auto opacity-90 sm:h-47.5"
      />

      <div className="relative flex items-center gap-3 sm:gap-4">
        <Image
          src={advantage.titleIcon}
          alt=""
          width={38}
          height={37}
          className="h-9.25 w-9.5 object-contain"
        />
        <h3 className="font-heading text-xl font-bold text-white sm:text-2xl">{advantage.title}</h3>
      </div>

      <ul className="relative mt-8 space-y-5 pb-8 sm:mt-9 sm:space-y-6">
        {advantage.items.map((item) => (
          <li key={item.id} className="flex gap-4 sm:gap-6">
            <Image
              src={advantage.checkIcon}
              alt=""
              width={19}
              height={16}
              className="mt-1 h-4 w-4.75 shrink-0 object-contain"
            />
            <div>
              <p className="text-sm font-semibold text-white sm:text-base sm:leading-6">
                {item.title}
              </p>
              <p className="text-sm text-white/70 sm:text-base">{item.description}</p>
            </div>
          </li>
        ))}
      </ul>

      <HashScrollLink
        href={advantage.ctaHref}
        className="brand-gradient relative inline-flex w-full items-center justify-center gap-3 rounded-lg px-5 py-4 font-heading text-base font-bold text-white transition hover:brightness-105 sm:py-5 sm:text-lg"
      >
        <Image
          src={advantage.ctaIcon}
          alt=""
          width={18}
          height={20}
          className="h-5 w-4.5 object-contain"
        />
        {advantage.ctaLabel}
      </HashScrollLink>
    </div>
  );
}
