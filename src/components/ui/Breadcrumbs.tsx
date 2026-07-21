import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import type { BreadcrumbItem } from "@/types/breadcrumb";

type BreadcrumbsProps = {
  items: BreadcrumbItem[];
  className?: string;
};

export default function Breadcrumbs({ items, className = "" }: BreadcrumbsProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex flex-wrap items-center gap-1.5 text-sm text-slate-500 ${className}`}
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        const isHome = item.isHome || item.id === "home" || index === 0;

        return (
          <span key={item.id} className="inline-flex max-w-full items-center gap-1.5">
            {index > 0 && (
              <ChevronRight className="size-3.5 shrink-0 text-slate-400" strokeWidth={2} />
            )}

            {item.href && !isLast ? (
              <Link
                href={item.href}
                className="inline-flex cursor-pointer items-center gap-1.5 transition hover:text-secondary-700"
              >
                {isHome && <Home className="size-4 shrink-0" strokeWidth={2} />}
                <span className="truncate">{item.label}</span>
              </Link>
            ) : (
              <span
                className={`inline-flex max-w-full items-center gap-1.5 ${
                  isLast ? "font-medium text-secondary-700" : ""
                }`}
              >
                {isHome && <Home className="size-4 shrink-0" strokeWidth={2} />}
                <span className="truncate">{item.label}</span>
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
