import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

type EventsPaginationProps = {
  page: number;
  totalPages: number;
  buildHref: (page: number) => string;
};

export default function EventsPagination({
  page,
  totalPages,
  buildHref,
}: EventsPaginationProps) {
  if (totalPages <= 1) return null;

  const pages: (number | "...")[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - 1 && i <= page + 1)) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== "...") {
      pages.push("...");
    }
  }

  return (
    <nav
      aria-label="Events pagination"
      className="mt-10 flex items-center justify-center gap-1.5 sm:gap-2"
    >
      <Link
        href={buildHref(Math.max(1, page - 1))}
        scroll={false}
        aria-disabled={page <= 1}
        className={`inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 ${
          page <= 1 ? "pointer-events-none opacity-40" : ""
        }`}
      >
        <ChevronLeft className="size-4" />
      </Link>

      {pages.map((p, idx) =>
        p === "..." ? (
          <span key={`ellipsis-${idx}`} className="px-2 text-slate-400">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={buildHref(p)}
            scroll={false}
            className={`inline-flex size-9 cursor-pointer items-center justify-center rounded-lg text-sm font-semibold transition ${
              p === page
                ? "bg-secondary-700 text-white shadow-xs"
                : "border border-slate-200 bg-white text-[#0A192F] hover:bg-slate-50"
            }`}
          >
            {p}
          </Link>
        ),
      )}

      <Link
        href={buildHref(Math.min(totalPages, page + 1))}
        scroll={false}
        aria-disabled={page >= totalPages}
        className={`inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 ${
          page >= totalPages ? "pointer-events-none opacity-40" : ""
        }`}
      >
        <ChevronRight className="size-4" />
      </Link>
    </nav>
  );
}
