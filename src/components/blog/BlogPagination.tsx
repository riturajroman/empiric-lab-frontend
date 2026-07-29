import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

type BlogPaginationProps = {
  currentPage: number;
  totalPages: number;
  buildHref: (page: number) => string;
};

export default function BlogPagination({ currentPage, totalPages, buildHref }: BlogPaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav aria-label="Blog pagination" className="flex flex-wrap items-center justify-center gap-2 pt-2">
      <PageLink
        page={currentPage - 1}
        disabled={currentPage <= 1}
        buildHref={buildHref}
        ariaLabel="Previous page"
      >
        <ChevronLeft className="size-5" strokeWidth={2} />
      </PageLink>

      {pages.map((page) => {
        const isActive = page === currentPage;
        return (
          <Link
            key={page}
            href={buildHref(page)}
            scroll={false}
            aria-label={`Page ${page}`}
            aria-current={isActive ? "page" : undefined}
            className={`inline-flex size-10 cursor-pointer items-center justify-center rounded-xl text-sm font-bold transition ${
              isActive
                ? "bg-[#0A192F] text-white"
                : "border border-[#0A192F]/20 text-[#0A192F] hover:bg-[#0A192F] hover:text-white"
            }`}
          >
            {page}
          </Link>
        );
      })}

      <PageLink page={currentPage + 1} disabled={currentPage >= totalPages} buildHref={buildHref} ariaLabel="Next page">
        <ChevronRight className="size-5" strokeWidth={2} />
      </PageLink>
    </nav>
  );
}

function PageLink({
  page,
  disabled,
  buildHref,
  ariaLabel,
  children,
}: {
  page: number;
  disabled: boolean;
  buildHref: (page: number) => string;
  ariaLabel: string;
  children: React.ReactNode;
}) {
  const className =
    "inline-flex size-10 cursor-pointer items-center justify-center rounded-xl border border-[#0A192F]/20 text-[#0A192F] transition hover:bg-[#0A192F] hover:text-white";

  if (disabled) {
    return (
      <span aria-hidden aria-label={ariaLabel} className={`${className} cursor-not-allowed opacity-40`}>
        {children}
      </span>
    );
  }

  return (
    <Link href={buildHref(page)} scroll={false} aria-label={ariaLabel} className={className}>
      {children}
    </Link>
  );
}
