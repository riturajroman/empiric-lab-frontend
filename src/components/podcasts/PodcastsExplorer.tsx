"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Mic,
  Video,
  Radio,
  SlidersHorizontal,
  Home,
  GraduationCap,
  BookOpen,
  RotateCcw,
} from "lucide-react";
import type { PodcastsListingData } from "@/types/podcasts";
import { PodcastCard } from "@/components/podcasts/PodcastCard";
import PodcastCategorySidebar from "@/components/podcasts/PodcastCategorySidebar";

export function PodcastsExplorer({ data }: { data: PodcastsListingData }) {
  const { categories, podcasts, explorer } = data;

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedKind, setSelectedKind] = useState<"all" | "audio" | "video">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredPodcasts = useMemo(() => {
    return podcasts.filter((p) => {
      // Category filter
      if (
        selectedCategory !== "all" &&
        p.categoryId !== selectedCategory &&
        p.categorySlug !== selectedCategory
      ) {
        return false;
      }
      // Kind filter
      if (selectedKind !== "all" && p.kind !== selectedKind) {
        return false;
      }
      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = p.title.toLowerCase().includes(q);
        const matchGuest = p.guestName?.toLowerCase().includes(q) ?? false;
        const matchDesc = p.description?.toLowerCase().includes(q) ?? false;
        const matchCat = p.categoryLabel?.toLowerCase().includes(q) ?? false;
        if (!matchTitle && !matchGuest && !matchDesc && !matchCat) return false;
      }
      return true;
    });
  }, [podcasts, selectedCategory, selectedKind, searchQuery]);

  return (
    <section
      id="episodes"
      className="scroll-mt-24 bg-[#F8F9FB] pt-14 pb-16 sm:pt-16 sm:pb-20 lg:pt-24 lg:pb-24"
    >
      <div className="container">
        {/* Section Heading & Search on Top Right */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200/80">
          <div className="max-w-2xl">
            {explorer.eyebrow && (
              <p className="text-xs font-bold tracking-[0.16em] text-secondary-700 uppercase sm:text-[13px]">
                {explorer.eyebrow}
              </p>
            )}
            <h2 className="mt-2 font-heading text-[28px] leading-tight font-bold tracking-tight text-[#0B1B33] sm:text-3xl lg:text-[36px]">
              {explorer.heading}
            </h2>
            {explorer.description && (
              <p className="mt-3 text-sm leading-relaxed text-[#64748B] sm:text-base">
                {explorer.description}
              </p>
            )}
          </div>

          {/* Search Bar on Right */}
          <div className="relative w-full md:w-80 shrink-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input
              type="text"
              placeholder={explorer.searchPlaceholder || "Search episodes by topic, speaker, or keyword…"}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-600/20 shadow-xs"
            />
          </div>
        </div>

        {/* 2-Column Layout with Left Sticky Sidebar */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[280px_minmax(0,1fr)]">
          {/* Left Column: Categories Sidebar */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <PodcastCategorySidebar
              categories={categories}
              activeId={selectedCategory}
              onSelect={setSelectedCategory}
              totalCount={podcasts.length}
            />
          </div>

          {/* Right Column: Format Filters + Podcast Grid / Empty State */}
          <div className="flex flex-col gap-6">
            {/* Format Toggle Filter Bar */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1 w-fit">
                <button
                  type="button"
                  onClick={() => setSelectedKind("all")}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                    selectedKind === "all"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  All Formats
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedKind("audio")}
                  className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                    selectedKind === "audio"
                      ? "bg-white text-emerald-700 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Radio className="size-3.5" />
                  Audio Only
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedKind("video")}
                  className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                    selectedKind === "video"
                      ? "bg-white text-rose-700 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Video className="size-3.5" />
                  Video Only
                </button>
              </div>

              {/* Matching Episodes Count */}
              <span className="text-xs font-medium text-slate-500">
                Showing <strong className="text-slate-800">{filteredPodcasts.length}</strong> episode{filteredPodcasts.length === 1 ? "" : "s"}
              </span>
            </div>

            {/* Content Viewport */}
            {podcasts.length === 0 ? (
              /* When NO podcasts exist -> 4-button placeholder card */
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center sm:p-12 lg:p-14 shadow-xs">
                <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-secondary-700/10 text-secondary-700">
                  <Mic className="size-8" />
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                  Podcasts
                </span>
                <h3 className="mt-3 font-heading text-2xl font-bold text-slate-900 sm:text-3xl">
                  No Podcasts Published Yet
                </h3>
                <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                  We haven&apos;t published any podcast episodes yet. We are actively
                  producing engaging episodes featuring industry pioneers discussing
                  Generative AI, AI-powered agile workflows, cloud architecture, and
                  leadership strategies. Stay tuned!
                </p>

                <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                  <Link
                    href="/"
                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-linear-to-r from-[#00438E] to-[#1D59AB] px-5 py-3 font-heading text-sm font-bold text-white shadow-[0_6px_18px_rgba(0,67,142,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_8px_24px_rgba(0,67,142,0.3)]"
                  >
                    <Home className="size-4" />
                    Go to Home
                  </Link>

                  <Link
                    href="/#home-courses"
                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-linear-to-r from-[#EA4E1A] to-[#FD331F] px-5 py-3 font-heading text-sm font-bold text-white shadow-[0_6px_18px_rgba(234,78,26,0.25)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_8px_24px_rgba(234,78,26,0.35)]"
                  >
                    <GraduationCap className="size-4" />
                    Explore Our Courses
                  </Link>

                  <Link
                    href="/webinars"
                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-linear-to-r from-[#0B1B33] to-[#1E293B] px-5 py-3 font-heading text-sm font-bold text-white shadow-[0_6px_18px_rgba(11,27,51,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_8px_24px_rgba(11,27,51,0.3)]"
                  >
                    <Video className="size-4" />
                    Watch Webinars
                  </Link>

                  <Link
                    href="/blog"
                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-linear-to-r from-[#4F46E5] to-[#6366F1] px-5 py-3 font-heading text-sm font-bold text-white shadow-[0_6px_18px_rgba(79,70,229,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_8px_24px_rgba(79,70,229,0.3)]"
                  >
                    <BookOpen className="size-4" />
                    Read Blogs
                  </Link>
                </div>
              </div>
            ) : filteredPodcasts.length > 0 ? (
              /* Render Episode Cards Grid */
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filteredPodcasts.map((podcast) => (
                  <PodcastCard key={podcast.id} podcast={podcast} />
                ))}
              </div>
            ) : (
              /* Filter / Search yielded zero matches */
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                  <SlidersHorizontal className="size-6" />
                </div>
                <h3 className="mt-4 font-heading text-lg font-bold text-slate-900">
                  No matching episodes found
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Try adjusting your category, format filters, or search term.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("all");
                    setSelectedKind("all");
                    setSearchQuery("");
                  }}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 transition cursor-pointer"
                >
                  <RotateCcw className="size-3.5" />
                  Reset Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
