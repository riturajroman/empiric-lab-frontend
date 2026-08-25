"use client";

import { ChevronRight, Radio } from "lucide-react";
import CmsIcon from "@/components/ui/CmsIcon";
import { getToneClasses } from "@/data/interview-questions";
import type { PodcastCategoryFilter } from "@/types/podcasts";

export default function PodcastCategorySidebar({
  categories,
  activeId,
  onSelect,
  totalCount,
}: {
  categories: PodcastCategoryFilter[];
  activeId: string;
  onSelect: (id: string) => void;
  totalCount: number;
}) {
  return (
    <aside className="rounded-2xl border border-[#E8EEF5] bg-white p-4 shadow-[0_8px_28px_rgba(15,23,42,0.06)] sm:p-5">
      <h2 className="font-heading text-lg font-bold tracking-tight text-[#0B1B33]">
        Categories
      </h2>

      <ul className="mt-4 flex flex-col gap-1.5">
        {/* All Episodes */}
        <li>
          <button
            type="button"
            onClick={() => onSelect("all")}
            className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
              activeId === "all"
                ? "bg-primary-700 text-white shadow-[0_8px_18px_rgba(29,89,171,0.28)]"
                : "text-[#0F172A] hover:bg-[#F4F8FD]"
            }`}
          >
            <span
              className={`inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg ${
                activeId === "all"
                  ? "bg-white/15 text-white"
                  : "bg-primary-700 text-white"
              }`}
            >
              <Radio className="size-4" />
            </span>

            <span
              className={`min-w-0 flex-1 truncate text-sm font-semibold ${
                activeId === "all" ? "text-white" : "text-[#0F172A]"
              }`}
            >
              All Episodes
            </span>

            <div className="flex items-center gap-1.5 shrink-0">
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${
                  activeId === "all"
                    ? "bg-white/20 text-white"
                    : "bg-[#F1F5F9] text-[#64748B]"
                }`}
              >
                {totalCount}
              </span>
              <ChevronRight
                className={`size-4 transition ${
                  activeId === "all" ? "text-white" : "text-slate-400"
                }`}
              />
            </div>
          </button>
        </li>

        {/* Dynamic Categories */}
        {categories.map((category) => {
          const active = category.id === activeId;
          const tone = getToneClasses(category.tone || "blue");

          return (
            <li key={category.id}>
              <button
                type="button"
                onClick={() => onSelect(category.id)}
                className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                  active
                    ? "bg-primary-700 text-white shadow-[0_8px_18px_rgba(29,89,171,0.28)]"
                    : "text-[#0F172A] hover:bg-[#F4F8FD]"
                }`}
              >
                <span
                  className={`inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg ${
                    active ? "bg-white/15 text-white" : "text-white"
                  }`}
                  style={active ? undefined : { backgroundColor: tone.iconBg }}
                >
                  {category.iconUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={category.iconUrl}
                      alt=""
                      className="size-full object-cover"
                    />
                  ) : (
                    <CmsIcon
                      icon={category.icon || "lucide:mic"}
                      className="size-4"
                    />
                  )}
                </span>

                <span
                  className={`min-w-0 flex-1 truncate text-sm font-semibold ${
                    active ? "text-white" : "text-[#0F172A]"
                  }`}
                >
                  {category.label}
                </span>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[#F1F5F9] text-[#64748B]"
                    }`}
                  >
                    {category.count}
                  </span>
                  <ChevronRight
                    className={`size-4 transition ${
                      active ? "text-white" : "text-slate-400"
                    }`}
                  />
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
