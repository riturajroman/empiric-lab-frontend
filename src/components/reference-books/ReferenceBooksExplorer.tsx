"use client";

import { useMemo, useState } from "react";
import DownloadLeadModal from "@/components/shared/DownloadLeadModal";
import EbookCard from "@/components/reference-books/EbookCard";
import InterviewCategorySidebar from "@/components/interview-questions/InterviewCategorySidebar";
import type { ReferenceBooksListingData } from "@/types/reference-books";

export default function ReferenceBooksExplorer({
  data,
}: {
  data: ReferenceBooksListingData;
}) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [downloadTitle, setDownloadTitle] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (activeCategory === "all") return data.cards;
    return data.cards.filter((card) => card.categoryId === activeCategory);
  }, [activeCategory, data.cards]);

  const activeLabel =
    data.categories.find((c) => c.id === activeCategory)?.label ?? "All Categories";

  return (
    <section
      id="resources"
      className="scroll-mt-24 bg-[#F8F9FB] pt-14 pb-16 sm:pt-16 sm:pb-20 lg:pt-28 lg:pb-24"
    >
      <div className="container">
        <div className="mb-8 max-w-2xl sm:mb-10">
          <p className="text-xs font-bold tracking-[0.16em] text-secondary-700 uppercase sm:text-[13px]">
            {data.explorer.eyebrow}
          </p>
          <h2 className="mt-2 font-heading text-[28px] leading-tight font-bold tracking-tight text-[#0B1B33] sm:text-3xl lg:text-[36px]">
            {data.explorer.heading}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#64748B] sm:text-base">
            {data.explorer.description}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[280px_minmax(0,1fr)]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <InterviewCategorySidebar
              categories={data.categories}
              activeId={activeCategory}
              onSelect={setActiveCategory}
            />
          </div>

          <div className="min-w-0">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-sm font-semibold tracking-wide text-primary-700 uppercase">
                  {data.explorer.gridLabel}
                </p>
                <h3 className="mt-1 font-heading text-xl font-bold tracking-tight text-[#0B1B33] sm:text-2xl">
                  {activeLabel}
                </h3>
              </div>
              <p className="text-sm text-[#64748B]">
                {filtered.length} {filtered.length === 1 ? "ebook" : "ebooks"}
              </p>
            </div>

            {filtered.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#D7E4F4] bg-white px-6 py-14 text-center">
                <p className="font-heading text-lg font-bold text-[#0B1B33]">
                  No ebooks yet
                </p>
                <p className="mt-2 text-sm text-[#64748B]">
                  Try another category, or check back soon.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
                {filtered.map((card) => (
                  <EbookCard
                    key={card.id}
                    card={card}
                    onDownload={() => {
                      setDownloadTitle(card.title);
                      setDownloadUrl(card.fileUrl ?? null);
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <DownloadLeadModal
        open={Boolean(downloadTitle)}
        onClose={() => {
          setDownloadTitle(null);
          setDownloadUrl(null);
        }}
        variant="ebook"
        resourceTitle={downloadTitle ?? undefined}
        downloadUrl={downloadUrl}
      />
    </section>
  );
}
