"use client";

import Image from "next/image";
import { Wrench, Download, FileText } from "lucide-react";
import { getToneClasses } from "@/data/free-tools-and-techniques";
import type { FreeToolCard as FreeToolCardType } from "@/types/free-tools";
import CmsIcon from "@/components/ui/CmsIcon";

export default function FreeToolCard({
  card,
  onDownload,
}: {
  card: FreeToolCardType;
  onDownload: () => void;
}) {
  const tone = getToneClasses(card.tone);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-[0_8px_28px_rgba(15,23,42,0.06)] transition duration-300 hover:-translate-y-0.5 hover:border-[#D7E4F4] hover:shadow-[0_16px_40px_rgba(15,23,42,0.1)]">
      <div className="relative aspect-16/10 overflow-hidden bg-[#F1F5F9] flex items-center justify-center p-2 sm:p-2.5">
        {card.image ? (
          <div className="relative size-full flex items-center justify-center">
            <Image
              src={card.image}
              alt={card.imageAlt || card.title}
              fill
              sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
              className="object-contain drop-shadow-sm transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </div>
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[#D7E4F4] bg-[#F8FAFC] p-3 text-center">
            <div
              className="inline-flex size-10 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: tone.iconBg }}
            >
              <Wrench className="size-5" strokeWidth={2} />
            </div>
            <span className="line-clamp-1 text-xs font-semibold text-[#64748B]">
              {card.categoryLabel}
            </span>
          </div>
        )}

        {card.image ? (
          <>
            <span
              className="absolute top-2.5 left-2.5 inline-flex size-8 items-center justify-center overflow-hidden rounded-lg text-white shadow-[0_4px_12px_rgba(15,23,42,0.15)]"
              style={{ backgroundColor: tone.iconBg }}
            >
              {card.iconUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={card.iconUrl}
                  alt=""
                  className="size-full object-cover"
                />
              ) : (
                <CmsIcon icon={card.icon} className="size-4" fallback="user" />
              )}
            </span>
            <span className="absolute right-2.5 top-2.5 rounded-full border border-slate-200/90 bg-white/95 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-slate-700 uppercase shadow-sm backdrop-blur-sm">
              {card.categoryLabel}
            </span>
          </>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-5 pt-5 pb-5 sm:px-6">
        <p
          className={`text-[11px] font-bold tracking-[0.14em] uppercase ${tone.label}`}
        >
          Free Tool
        </p>
        <h3 className="mt-1.5 font-heading text-[17px] leading-snug font-bold tracking-tight text-[#0B1B33] sm:text-lg">
          {card.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#64748B]">
          {card.description}
        </p>

        <div className="mt-auto flex flex-col gap-4 pt-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#64748B] sm:text-[13px]">
            <span className="inline-flex items-center gap-1.5">
              <Wrench className="size-3.5 shrink-0" strokeWidth={2} />
              {card.pages}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FileText className="size-3.5 shrink-0" strokeWidth={2} />
              {card.format}
            </span>
          </div>

          <button
            type="button"
            onClick={onDownload}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#D7E4F4] bg-[#F4F8FD] text-sm font-bold text-primary-700 transition duration-300 hover:border-primary-700/30 hover:bg-[#EEF5FF] hover:shadow-[0_6px_16px_rgba(29,89,171,0.12)]"
          >
            Download Tool
            <Download className="size-4" strokeWidth={2.4} />
          </button>
        </div>
      </div>
    </article>
  );
}
