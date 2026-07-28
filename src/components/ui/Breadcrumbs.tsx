import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import type { BreadcrumbItem } from "@/types/breadcrumb";
import { JsonLd } from "@/components/seo/JsonLd";

type BreadcrumbsProps = {
  items: BreadcrumbItem[];
  className?: string;
  variant?: "default" | "light";
};

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://empiriclab.in").replace(/\/$/, "");

/** BreadcrumbList JSON-LD (plan Section 8A) — emitted from the exact same `items`
 * array the visible trail already renders below; invisible, no UI change. */
function breadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      ...(item.href ? { item: `${SITE_URL}${item.href}` } : {}),
    })),
  };
}

export default function Breadcrumbs({
  items,
  className = "",
  variant = "default",
}: BreadcrumbsProps) {
  const isLight = variant === "light";
  const base = isLight ? "text-white/80" : "text-black";
  const hover = isLight ? "hover:text-white" : "hover:text-secondary-700";
  const last = isLight ? "font-medium text-white" : "font-medium text-secondary-700";
  const chevron = isLight ? "text-white/50" : "text-black/45";

  return (
    <nav aria-label="Breadcrumb" className={`flex flex-wrap items-center gap-1.5 text-sm ${base} ${className}`}>
      {items.length > 1 ? <JsonLd data={breadcrumbJsonLd(items)} /> : null}
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        const isHome = item.isHome || item.id === "home" || index === 0;

        return (
          <span key={item.id} className="inline-flex max-w-full items-center gap-1.5">
            {index > 0 && (
              <ChevronRight className={`size-3.5 shrink-0 ${chevron}`} strokeWidth={2} />
            )}

            {item.href && !isLast ? (
              <Link
                href={item.href}
                className={`inline-flex cursor-pointer items-center gap-1.5 transition ${hover}`}
              >
                {isHome && <Home className="size-4 shrink-0" strokeWidth={2} />}
                <span className="truncate">{item.label}</span>
              </Link>
            ) : (
              <span className={`inline-flex max-w-full items-center gap-1.5 ${isLast ? last : ""}`}>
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
