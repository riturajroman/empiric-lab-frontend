import Image from "next/image";
import type { ConsultingServiceTile as ConsultingServiceTileData } from "@/types/consulting";

export default function ConsultingServiceTile({ tile }: { tile: ConsultingServiceTileData }) {
  return (
    <article className="flex h-full flex-col gap-4 rounded-lg border border-[#C2C6D4] bg-transparent px-8 pt-8 pb-16">
      <span className="brand-gradient inline-flex size-12 shrink-0 items-center justify-center rounded-full">
        <span className="relative size-5 overflow-hidden">
          <Image src={tile.icon} alt="" fill className="object-contain" />
        </span>
      </span>

      <h3 className="pt-2 text-xl leading-7 font-semibold text-white">{tile.title}</h3>

      <ul className="flex flex-col gap-2">
        {tile.items.map((item) => (
          <li key={item} className="flex items-center gap-2 text-base leading-6 text-white">
            <span className="relative size-3.75 shrink-0 overflow-hidden">
              <Image
                src="/images/consulting/services/icon-check.svg"
                alt=""
                fill
                className="object-contain"
              />
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
