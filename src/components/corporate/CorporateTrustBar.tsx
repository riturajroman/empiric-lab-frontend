import Image from "next/image";
import type { CorporateTrustItem } from "@/types/corporate";

export default function CorporateTrustBar({ items }: { items: CorporateTrustItem[] }) {
  return (
    <section className="border-y border-[rgba(194,198,212,0.3)] bg-white">
      <div className="container py-6 sm:py-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-center lg:justify-between lg:gap-6">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-3 lg:justify-center">
              <span className="inline-flex size-5 shrink-0 items-center justify-center overflow-hidden">
                <Image
                  src={item.icon}
                  alt=""
                  width={20}
                  height={20}
                  className="size-full object-contain"
                />
              </span>
              <p className="text-sm font-medium tracking-wide text-[#424752] uppercase sm:text-base">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
