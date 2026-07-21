"use client";

import { useState } from "react";
import { ChevronRight, FolderOpen, Layers } from "lucide-react";
import BlogNewsletterCard from "./BlogNewsletterCard";
import type { BlogNewsletter, BlogTopic } from "@/types/blog";

type BlogTopicsSidebarProps = {
  heading: string;
  topics: BlogTopic[];
  activeTopicId: string;
  newsletter: BlogNewsletter;
  onTopicChange?: (topicId: string) => void;
};

export default function BlogTopicsSidebar({
  heading,
  topics,
  activeTopicId,
  newsletter,
  onTopicChange,
}: BlogTopicsSidebarProps) {
  const [active, setActive] = useState(activeTopicId);

  function selectTopic(id: string) {
    setActive(id);
    onTopicChange?.(id);
  }

  return (
    <aside className="flex flex-col gap-6">
      <div>
        <p className="mb-3 text-xs font-bold tracking-[0.14em] text-slate-500 uppercase">
          {heading}
        </p>
        <ul className="flex flex-col gap-1.5">
          {topics.map((topic) => {
            const isActive = topic.id === active;
            return (
              <li key={topic.id}>
                <button
                  type="button"
                  onClick={() => selectTopic(topic.id)}
                  className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-3 text-left text-sm font-semibold transition ${
                    isActive
                      ? "bg-secondary-700 text-white shadow-[0_8px_20px_rgba(234,78,26,0.28)]"
                      : "bg-white text-[#0A192F] hover:bg-slate-50"
                  }`}
                >
                  {isActive ? (
                    <FolderOpen className="size-4 shrink-0" strokeWidth={2} />
                  ) : (
                    <Layers className="size-4 shrink-0 text-slate-400" strokeWidth={2} />
                  )}
                  <span className="min-w-0 flex-1 truncate">{topic.label}</span>
                  <ChevronRight
                    className={`size-4 shrink-0 ${isActive ? "text-white/80" : "text-slate-400"}`}
                    strokeWidth={2}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <BlogNewsletterCard data={newsletter} />
    </aside>
  );
}
