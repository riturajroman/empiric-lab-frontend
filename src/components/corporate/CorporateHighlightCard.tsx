import Image from "next/image";
import type { CorporateHighlight } from "@/types/corporate";

export default function CorporateHighlightCard({ item }: { item: CorporateHighlight }) {
  const isOrange = item.tone === "orange";

  return (
    <div className="flex flex-1 flex-col gap-1 rounded-2xl border border-[rgba(194,198,212,0.3)] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.05)] sm:p-8">
      <span
        className={`inline-flex size-12 items-center justify-center rounded-lg ${
          isOrange ? "bg-[rgba(254,100,49,0.1)]" : "bg-[rgba(0,67,142,0.1)]"
        }`}
      >
        <Image src={item.icon} alt="" width={26} height={26} className="size-6.5 object-contain" />
      </span>
      <h4
        className={`mt-4 font-heading text-base font-bold uppercase sm:text-lg ${
          isOrange ? "text-[#AE3100]" : "text-[#00438E]"
        }`}
      >
        {item.title}
      </h4>
      <p className="text-sm leading-5 text-[#424752]">{item.description}</p>
    </div>
  );
}
