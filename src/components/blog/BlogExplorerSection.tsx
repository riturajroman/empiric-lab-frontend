"use client";

import { useMemo, useState } from "react";
import { LayoutGrid, List } from "lucide-react";
import BlogCard from "./BlogCard";
import BlogNewsletterCard from "./BlogNewsletterCard";
import BlogPagination from "./BlogPagination";
import BlogTopicsSidebar from "./BlogTopicsSidebar";
import type { BlogNewsletter, BlogPost, BlogTopic } from "@/types/blog";

const PAGE_SIZE = 4;

type BlogExplorerSectionProps = {
  title: string;
  topicsHeading: string;
  topics: BlogTopic[];
  activeTopicId: string;
  posts: BlogPost[];
  newsletter: BlogNewsletter;
};

export default function BlogExplorerSection({
  title,
  topicsHeading,
  topics,
  activeTopicId,
  posts,
  newsletter,
}: BlogExplorerSectionProps) {
  const [topicId, setTopicId] = useState(activeTopicId);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    if (topicId === "latest") return posts;
    return posts.filter((post) => post.topicId === topicId);
  }, [posts, topicId]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function changeTopic(id: string) {
    setTopicId(id);
    setPage(1);
  }

  return (
    <section className="bg-[#F8F9FB] pb-14 sm:pb-20">
      <div className="container">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)] xl:gap-10">
          <div className="lg:hidden">
            <p className="mb-3 text-xs font-bold tracking-[0.14em] text-slate-500 uppercase">
              {topicsHeading}
            </p>
            <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] scrollbar-none [&::-webkit-scrollbar]:hidden">
              {topics.map((topic) => {
                const isActive = topic.id === topicId;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => changeTopic(topic.id)}
                    className={`shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition ${
                      isActive
                        ? "bg-secondary-700 text-white"
                        : "bg-white text-[#0A192F] ring-1 ring-slate-200"
                    }`}
                  >
                    {topic.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="hidden lg:block">
            <BlogTopicsSidebar
              heading={topicsHeading}
              topics={topics}
              activeTopicId={topicId}
              newsletter={newsletter}
              onTopicChange={changeTopic}
            />
          </div>

          <div className="flex min-w-0 flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-heading text-2xl font-bold text-[#0A192F] sm:text-3xl">
                {title}
              </h2>
              <div className="inline-flex items-center gap-1 rounded-lg bg-white p-1 shadow-sm ring-1 ring-slate-200">
                <button
                  type="button"
                  aria-label="Grid view"
                  onClick={() => setView("grid")}
                  className={`inline-flex size-9 cursor-pointer items-center justify-center rounded-md transition ${
                    view === "grid" ? "bg-[#0A192F] text-white" : "text-slate-400 hover:text-[#0A192F]"
                  }`}
                >
                  <LayoutGrid className="size-4" strokeWidth={2} />
                </button>
                <button
                  type="button"
                  aria-label="List view"
                  onClick={() => setView("list")}
                  className={`inline-flex size-9 cursor-pointer items-center justify-center rounded-md transition ${
                    view === "list" ? "bg-[#0A192F] text-white" : "text-slate-400 hover:text-[#0A192F]"
                  }`}
                >
                  <List className="size-4" strokeWidth={2} />
                </button>
              </div>
            </div>

            <div
              className={
                view === "grid"
                  ? "grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6"
                  : "flex flex-col gap-5"
              }
            >
              {visible.map((post) => (
                <BlogCard key={post.id} post={post} />
              ))}
            </div>

            <BlogPagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setPage}
            />

            <div className="lg:hidden">
              <BlogNewsletterCard data={newsletter} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
