"use client";

import { useState } from "react";
import Link from "next/link";
import { LayoutGrid, List } from "lucide-react";
import EventCard from "./EventCard";
import EventsCategorySidebar from "./EventsCategorySidebar";
import EventsPagination from "./EventsPagination";
import type { EventCategory, EventListItem } from "@/types/events-gallery";

type EventsExplorerSectionProps = {
  title: string;
  topicsHeading: string;
  categories: EventCategory[];
  activeCategorySlug: string;
  events: EventListItem[];
  page: number;
  totalPages: number;
};

export default function EventsExplorerSection({
  title,
  topicsHeading,
  categories,
  activeCategorySlug,
  events,
  page,
  totalPages,
}: EventsExplorerSectionProps) {
  const [view, setView] = useState<"grid" | "list">("grid");

  function buildHref(nextCategorySlug: string, nextPage: number) {
    const params = new URLSearchParams();
    if (nextCategorySlug) params.set("category", nextCategorySlug);
    if (nextPage > 1) params.set("page", String(nextPage));
    const qs = params.toString();
    return qs ? `/events-gallery?${qs}` : "/events-gallery";
  }

  return (
    <section className="bg-[#F8F9FB] pb-14 sm:pb-20">
      <div className="container">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)] xl:gap-10">
          {/* Mobile Category Pills */}
          <div className="lg:hidden">
            <p className="mb-3 text-xs font-bold tracking-[0.14em] text-slate-500 uppercase">
              {topicsHeading}
            </p>
            <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] scrollbar-none [&::-webkit-scrollbar]:hidden">
              {categories.map((cat) => {
                const isActive = (cat.slug || "") === (activeCategorySlug || "");
                return (
                  <Link
                    key={cat.id || "all"}
                    href={buildHref(cat.slug, 1)}
                    scroll={false}
                    className={`shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition ${
                      isActive
                        ? "bg-secondary-700 text-white shadow-xs"
                        : "bg-white text-[#0A192F] ring-1 ring-slate-200"
                    }`}
                  >
                    {cat.label}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Desktop Category Sidebar */}
          <div className="hidden lg:block lg:sticky lg:top-24 lg:self-start">
            <EventsCategorySidebar
              heading={topicsHeading}
              categories={categories}
              activeCategorySlug={activeCategorySlug}
              buildHref={(slug) => buildHref(slug, 1)}
            />
          </div>

          {/* Event Cards Grid / List */}
          <div className="flex min-w-0 flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-2xl font-bold text-[#0A192F] sm:text-3xl">
                  {title}
                </h2>
                {activeCategorySlug ? (
                  <Link
                    href="/events-gallery"
                    scroll={false}
                    className="mt-1 inline-block text-sm font-semibold text-primary-700 hover:underline"
                  >
                    ← View all events
                  </Link>
                ) : null}
              </div>

              <div className="inline-flex items-center gap-1 rounded-lg bg-white p-1 shadow-xs ring-1 ring-slate-200">
                <button
                  type="button"
                  aria-label="Grid view"
                  onClick={() => setView("grid")}
                  className={`cursor-pointer rounded-md p-1.5 transition ${
                    view === "grid"
                      ? "bg-slate-100 text-[#0A192F]"
                      : "text-slate-400 hover:text-slate-700"
                  }`}
                >
                  <LayoutGrid className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="List view"
                  onClick={() => setView("list")}
                  className={`cursor-pointer rounded-md p-1.5 transition ${
                    view === "list"
                      ? "bg-slate-100 text-[#0A192F]"
                      : "text-slate-400 hover:text-slate-700"
                  }`}
                >
                  <List className="size-4" />
                </button>
              </div>
            </div>

            {events.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                <p className="font-heading text-lg font-semibold text-[#0A192F]">
                  No events found
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  There are currently no events matching this category.
                </p>
                <Link
                  href="/events-gallery"
                  className="mt-4 inline-block font-semibold text-primary-700 hover:underline"
                >
                  Clear filter
                </Link>
              </div>
            ) : view === "grid" ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                {events.map((event) => (
                  <EventCard key={event.id} post={event} variant="grid" />
                ))}
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {events.map((event) => (
                  <EventCard key={event.id} post={event} variant="list" />
                ))}
              </div>
            )}

            <EventsPagination
              page={page}
              totalPages={totalPages}
              buildHref={(p) => buildHref(activeCategorySlug, p)}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
