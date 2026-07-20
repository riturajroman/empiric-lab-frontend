import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import type { CourseBreadcrumb } from "@/types/courses";

type CourseBreadcrumbsProps = {
  items: CourseBreadcrumb[];
};

export default function CourseBreadcrumbs({ items }: CourseBreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-[13px] text-[#64748B]">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <span key={item.id} className="inline-flex max-w-full items-center gap-1">
            {index > 0 && (
              <ChevronRight className="size-3.5 shrink-0 text-[#94A3B8]" strokeWidth={2} />
            )}
            {item.isHome ? (
              <Link
                href={item.href ?? "/"}
                className="inline-flex size-4 items-center justify-center text-[#001533] transition hover:text-[#FF6B00]"
                aria-label={item.label}
              >
                <Home className="size-4" strokeWidth={2} />
              </Link>
            ) : item.href && !isLast ? (
              <Link href={item.href} className="transition-colors hover:text-[#FF6B00]">
                {item.label}
              </Link>
            ) : (
              <span className={`truncate ${isLast ? "font-medium text-[#475569]" : ""}`}>
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
