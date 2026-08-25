"use client";

import Image from "next/image";
import { BookOpen } from "lucide-react";
import type { ReferenceBookCardItem } from "@/types/reference-books";

interface ReferenceBookCardProps {
  book: ReferenceBookCardItem;
}

export function ReferenceBookCard({ book }: ReferenceBookCardProps) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-[0_4px_20px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D7E4F4] hover:shadow-[0_16px_36px_rgba(15,23,42,0.1)]">
      {/* Book Cover Showcase Stage */}
      <div className="relative aspect-16/11 w-full overflow-hidden bg-linear-to-b from-[#F8FAFC] to-[#EEF3F8] p-3.5 sm:p-4 flex items-center justify-center">
        {book.image ? (
          <div className="relative size-full flex items-center justify-center">
            <Image
              src={book.image}
              alt={book.imageAlt || book.title}
              fill
              sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
              className="object-contain drop-shadow-[0_8px_18px_rgba(15,23,42,0.14)] transition-all duration-500 group-hover:scale-[1.04] group-hover:drop-shadow-[0_14px_26px_rgba(15,23,42,0.2)]"
            />
          </div>
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#D7E4F4] bg-white/70 p-4 text-center">
            <BookOpen className="size-8 text-slate-300" />
            <span className="line-clamp-2 text-xs font-semibold text-slate-400">
              {book.title}
            </span>
          </div>
        )}
      </div>

      {/* Book Title Only */}
      <div className="flex flex-1 flex-col px-4.5 pt-4 pb-5 sm:px-5 sm:pt-4.5 sm:pb-5">
        <h3
          className="font-heading text-base font-bold leading-snug tracking-tight text-[#0B1B33] transition-colors duration-200 group-hover:text-primary-700 sm:text-[17px] line-clamp-2"
          title={book.title}
        >
          {book.title}
        </h3>
      </div>
    </article>
  );
}

