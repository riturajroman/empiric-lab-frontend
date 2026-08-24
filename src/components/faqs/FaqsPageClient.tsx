"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { FAQ_CATEGORIES, FAQ_ITEMS } from "@/data/faqsPageData";
import FaqsAccordionList from "./FaqsAccordionList";
import FaqsBottomCta from "./FaqsBottomCta";
import FaqsCategoryDropdown from "./FaqsCategoryDropdown";
import FaqsHero from "./FaqsHero";
import FaqsQuickHelpCards from "./FaqsQuickHelpCards";

export default function FaqsPageClient() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategoryId, setActiveCategoryId] = useState("all");

  // Calculate item counts per category
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: FAQ_ITEMS.length,
    };
    for (const item of FAQ_ITEMS) {
      counts[item.categoryId] = (counts[item.categoryId] || 0) + 1;
    }
    return counts;
  }, []);

  // Filter items based on active category and search query
  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return FAQ_ITEMS.filter((item) => {
      // Category match
      const matchesCategory =
        activeCategoryId === "all" || item.categoryId === activeCategoryId;
      if (!matchesCategory) return false;

      // Search match
      if (!query) return true;

      const inQuestion = item.question.toLowerCase().includes(query);
      const inAnswer = item.answer.toLowerCase().includes(query);
      const inCategory = item.categoryName.toLowerCase().includes(query);
      const inTags =
        item.tags?.some((t) => t.toLowerCase().includes(query)) ?? false;

      return inQuestion || inAnswer || inCategory || inTags;
    });
  }, [activeCategoryId, searchQuery]);

  const handleSelectCategory = (catId: string) => {
    setActiveCategoryId(catId);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setActiveCategoryId("all");
  };

  // Get active category meta
  const activeCategory = FAQ_CATEGORIES.find((c) => c.id === activeCategoryId);

  return (
    <div className="flex-1 bg-[#F8F9FB]">
      {/* 1. Hero Section */}
      <FaqsHero />

      {/* 2. Main FAQ Explorer with Search on one side and Category Dropdown on the other */}
      <section className="py-10 sm:py-14 lg:py-16">
        <div className="container max-w-5xl">
          {/* Unified Toolbar: Search on Left, Category Dropdown on Right */}
          <div className="mb-8 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-sm sm:p-4.5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              {/* Search Input on Left */}
              <div className="relative flex flex-1 items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50/50 transition focus-within:border-primary-700 focus-within:bg-white focus-within:ring-3 focus-within:ring-primary-700/10">
                <Search
                  className="pointer-events-none ml-3.5 size-4.5 shrink-0 text-slate-400 sm:ml-4 sm:size-5"
                  strokeWidth={2.2}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search questions e.g. exam voucher, batch timings, EMI, refund..."
                  aria-label="Search questions"
                  className="w-full bg-transparent px-3 py-2.5 text-sm font-medium text-[#0B1B33] placeholder:text-slate-400 focus:outline-none sm:py-3 sm:text-base"
                />

                {searchQuery ? (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    aria-label="Clear search query"
                    className="mr-2.5 flex size-7 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700"
                  >
                    <X className="size-4" strokeWidth={2.4} />
                  </button>
                ) : null}
              </div>

              {/* Category Dropdown on Right */}
              <FaqsCategoryDropdown
                categories={FAQ_CATEGORIES}
                activeCategoryId={activeCategoryId}
                onSelectCategory={handleSelectCategory}
                categoryCounts={categoryCounts}
              />
            </div>

            {/* Active Status & Reset Indicator */}
            {(searchQuery.trim() || activeCategoryId !== "all") && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-1 pt-2.5 text-xs text-slate-500 sm:text-sm">
                <span>
                  Showing <strong>{filteredItems.length}</strong> matching{" "}
                  {filteredItems.length === 1 ? "question" : "questions"}
                  {activeCategoryId !== "all" && (
                    <>
                      {" "}in <span className="font-semibold text-slate-700">{activeCategory?.name}</span>
                    </>
                  )}
                  {searchQuery.trim() && (
                    <>
                      {" "}for &ldquo;<span className="font-semibold text-slate-700">{searchQuery}</span>&rdquo;
                    </>
                  )}
                </span>

                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="cursor-pointer font-semibold text-primary-700 hover:underline"
                >
                  Reset all filters
                </button>
              </div>
            )}
          </div>

          {/* Section Heading for Selected Category (when not searching) */}
          {!searchQuery.trim() && (
            <div className="mb-6 flex flex-col justify-between gap-2 border-b border-slate-200/80 pb-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-heading text-xl font-bold text-[#0B1B33] sm:text-2xl">
                  {activeCategory?.name ?? "All Questions"}
                </h2>
                <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                  {activeCategory?.description}
                </p>
              </div>

              <span className="shrink-0 text-xs font-semibold text-slate-500">
                {filteredItems.length}{" "}
                {filteredItems.length === 1 ? "question" : "questions"}
              </span>
            </div>
          )}

          {/* Interactive Accordion List (only first item open by default) */}
          <FaqsAccordionList
            items={filteredItems}
            searchQuery={searchQuery}
            onClearSearch={handleClearSearch}
          />
        </div>
      </section>

      {/* 3. Quick Help / Guidance Cards */}
      <FaqsQuickHelpCards />

      {/* 4. Bottom CTA (High Contrast, Direct to Enquiry) */}
      <FaqsBottomCta />
    </div>
  );
}
