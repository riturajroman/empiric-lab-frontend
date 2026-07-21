import Image from "next/image";
import type { CorporateWhyChooseUsData } from "@/types/corporate";

export default function CorporateCorePromiseBar({
  promise,
}: {
  promise: CorporateWhyChooseUsData["promise"];
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[rgba(0,67,142,0.1)] bg-white shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1),0_8px_10px_-6px_rgba(0,0,0,0.1)]">
      <div className="flex flex-col lg:flex-row">
        <div className="flex min-w-60 flex-col items-center justify-center gap-4 bg-[#00438E] px-8 py-7 sm:px-12 sm:py-8">
          <Image
            src={promise.icon}
            alt=""
            width={30}
            height={30}
            className="size-7.5 object-contain"
          />
          <p className="text-sm text-white uppercase">{promise.label}</p>
        </div>

        <div className="flex flex-1 items-center justify-between gap-6 bg-linear-to-r from-white to-[#FCF9F8] px-6 py-6 sm:px-10 sm:py-10 lg:px-12">
          <p className="max-w-3xl text-base leading-relaxed font-medium text-[#1C1B1B] italic sm:text-xl sm:leading-[27.5px]">
            &ldquo;{promise.quote}&rdquo;
          </p>
          <Image
            src={promise.trendIcon}
            alt=""
            width={88}
            height={30}
            className="hidden h-7.5 w-22 shrink-0 object-contain md:block"
          />
        </div>
      </div>
    </div>
  );
}
