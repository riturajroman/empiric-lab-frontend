import { Award, MapPin, ShieldCheck, Star, type LucideIcon } from "lucide-react";
import type { CorporateTrustItem } from "@/types/corporate";

const TRUST_ICONS: Record<string, LucideIcon> = {
  network: ShieldCheck,
  certified: Award,
  hybrid: MapPin,
  roi: Star,
};

export default function CorporateTrustBar({ items }: { items: CorporateTrustItem[] }) {
  return (
    <section className="border-y border-[rgba(194,198,212,0.3)] bg-white">
      <div className="container py-3.5 sm:py-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-center lg:justify-between lg:gap-5">
          {items.map((item) => {
            const Icon = TRUST_ICONS[item.id] ?? Star;
            return (
              <div key={item.id} className="flex items-center gap-2.5 lg:justify-center">
                <Icon
                  className="size-5 shrink-0 text-[#5B9BD5]"
                  strokeWidth={1.75}
                  aria-hidden
                />
                <p className="text-sm font-medium tracking-wide text-[#424752] uppercase sm:text-base">
                  {item.label}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
