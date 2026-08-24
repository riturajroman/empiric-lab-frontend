import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { EventCategory } from "@/types/events-gallery";

type EventsCategorySidebarProps = {
  heading: string;
  categories: EventCategory[];
  activeCategorySlug: string;
  buildHref: (slug: string) => string;
};

export default function EventsCategorySidebar({
  heading,
  categories,
  activeCategorySlug,
  buildHref,
}: EventsCategorySidebarProps) {
  return (
    <aside className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <h3 className="font-heading mb-4 text-xs font-bold tracking-[0.14em] text-slate-500 uppercase">
        {heading}
      </h3>
      <nav className="flex flex-col gap-1">
        {categories.map((cat) => {
          const isActive = (cat.slug || "") === (activeCategorySlug || "");
          return (
            <Link
              key={cat.id || "all"}
              href={buildHref(cat.slug)}
              scroll={false}
              className={`group flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                isActive
                  ? "bg-secondary-700 text-white shadow-xs"
                  : "text-[#0A192F] hover:bg-slate-50 hover:text-primary-700"
              }`}
            >
              <span className="min-w-0 flex-1 truncate">{cat.label}</span>
              <div className="flex items-center gap-1.5 shrink-0">
                {cat.count !== undefined ? (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-600 group-hover:bg-primary-50 group-hover:text-primary-700"
                    }`}
                  >
                    {cat.count}
                  </span>
                ) : null}
                <ChevronRight
                  className={`size-4 transition group-hover:translate-x-0.5 ${
                    isActive ? "text-white" : "text-slate-400"
                  }`}
                />
              </div>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
