"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

type BlogPaginationProps = {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

export default function BlogPagination({
  currentPage,
  totalPages,
  onPageChange,
}: BlogPaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav aria-label="Blog pagination" className="flex flex-wrap items-center justify-center gap-2 pt-2">
      <button
        type="button"
        aria-label="Previous page"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="inline-flex size-10 cursor-pointer items-center justify-center rounded-xl border border-[#0A192F]/20 text-[#0A192F] transition hover:bg-[#0A192F] hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[#0A192F]"
      >
        <ChevronLeft className="size-5" strokeWidth={2} />
      </button>

      {pages.map((page) => {
        const isActive = page === currentPage;
        return (
          <button
            key={page}
            type="button"
            aria-label={`Page ${page}`}
            aria-current={isActive ? "page" : undefined}
            onClick={() => onPageChange(page)}
            className={`inline-flex size-10 cursor-pointer items-center justify-center rounded-xl text-sm font-bold transition ${
              isActive
                ? "bg-[#0A192F] text-white"
                : "border border-[#0A192F]/20 text-[#0A192F] hover:bg-[#0A192F] hover:text-white"
            }`}
          >
            {page}
          </button>
        );
      })}

      <button
        type="button"
        aria-label="Next page"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className="inline-flex size-10 cursor-pointer items-center justify-center rounded-xl border border-[#0A192F]/20 text-[#0A192F] transition hover:bg-[#0A192F] hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[#0A192F]"
      >
        <ChevronRight className="size-5" strokeWidth={2} />
      </button>
    </nav>
  );
}
