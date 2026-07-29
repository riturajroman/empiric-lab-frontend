"use client";

import { useMemo, useState } from "react";
import InterviewCategorySidebar from "@/components/interview-questions/InterviewCategorySidebar";
import PracticeExamCard from "@/components/practice-exams/PracticeExamCard";
import type { PracticeExamsListingData } from "@/types/practice-exams";

export default function PracticeExamsExplorer({
  data,
  heading,
}: {
  data: PracticeExamsListingData;
  heading?: string;
}) {
  const [activeCategory, setActiveCategory] = useState("all");

  const filtered = useMemo(() => {
    if (activeCategory === "all") return data.cards;
    return data.cards.filter((card) => card.categoryId === activeCategory);
  }, [activeCategory, data.cards]);

  const activeLabel =
    data.categories.find((c) => c.id === activeCategory)?.label ?? "All Categories";

  return (
    <section
      id="resources"
      className="scroll-mt-24 bg-[#F8F9FB] pt-14 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24"
    >
      <div className="container">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[280px_minmax(0,1fr)]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <InterviewCategorySidebar
              categories={data.categories as Parameters<typeof InterviewCategorySidebar>[0]["categories"]}
              activeId={activeCategory}
              onSelect={setActiveCategory}
            />
          </div>

          <div className="min-w-0">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
              <div>
                {heading ? (
                  <p className="text-sm font-semibold tracking-wide text-primary-700 uppercase">
                    {heading}
                  </p>
                ) : null}
                <h2 className={`font-heading text-xl font-bold tracking-tight text-[#0B1B33] sm:text-2xl ${heading ? "mt-1" : ""}`}>
                  {activeLabel}
                </h2>
              </div>
              <p className="text-sm text-[#64748B]">
                {filtered.length} {filtered.length === 1 ? "test" : "tests"}
              </p>
            </div>

            {filtered.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#D7E4F4] bg-white px-6 py-14 text-center">
                <p className="font-heading text-lg font-bold text-[#0B1B33]">
                  No practice tests yet
                </p>
                <p className="mt-2 text-sm text-[#64748B]">
                  Try another category, or check back soon.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
                {filtered.map((card) => (
                  <PracticeExamCard key={card.id} card={card} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
