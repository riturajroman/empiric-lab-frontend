"use client";

import { useState } from "react";
import Link from "next/link";
import { LayoutGrid, List } from "lucide-react";
import BlogCard from "./BlogCard";
import BlogNewsletterCard from "./BlogNewsletterCard";
import BlogPagination from "./BlogPagination";
import BlogTopicsSidebar from "./BlogTopicsSidebar";
import type { BlogNewsletter, BlogPost, BlogTopic } from "@/types/blog";

type BlogExplorerSectionProps = {
  title: string;
  topicsHeading: string;
  topics: BlogTopic[];
  activeTopicId: string;
  activeAuthorId: string | null;
  activeAuthorName: string | null;
  posts: BlogPost[];
  newsletter: BlogNewsletter;
  page: number;
  totalPages: number;
};

/** Category filter + pagination are backend-driven (10 posts/page) via `?topic=&author=&page=`
 * search params — every button here is a real link so filtering/pagination work without JS
 * and the server always renders the correct page. */
export default function BlogExplorerSection({
  title,
  topicsHeading,
  topics,
  activeTopicId,
  activeAuthorId,
  activeAuthorName,
  posts,
  newsletter,
  page,
  totalPages,
}: BlogExplorerSectionProps) {
  const [view, setView] = useState<"grid" | "list">("grid");

  function buildHref(nextTopicId: string, nextPage: number) {
    const params = new URLSearchParams();
    if (nextTopicId) params.set("topic", nextTopicId);
    if (activeAuthorId) params.set("author", activeAuthorId);
    if (nextPage > 1) params.set("page", String(nextPage));
    const qs = params.toString();
    return qs ? `/blog?${qs}` : "/blog";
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
                const isActive = topic.id === activeTopicId;
                return (
                  <Link
                    key={topic.id || "all"}
                    href={buildHref(topic.id, 1)}
                    scroll={false}
                    className={`shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition ${
                      isActive
                        ? "bg-secondary-700 text-white"
                        : "bg-white text-[#0A192F] ring-1 ring-slate-200"
                    }`}
                  >
                    {topic.label}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="hidden lg:block lg:sticky lg:top-24 lg:self-start">
            <BlogTopicsSidebar
              heading={topicsHeading}
              topics={topics}
              activeTopicId={activeTopicId}
              newsletter={newsletter}
              buildHref={(topicId) => buildHref(topicId, 1)}
            />
          </div>

          <div className="flex min-w-0 flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-2xl font-bold text-[#0A192F] sm:text-3xl">{title}</h2>
                {activeAuthorName ? (
                  <Link href="/blog" scroll={false} className="mt-1 inline-block text-sm font-semibold text-primary-700 hover:underline">
                    ← Back to all posts
                  </Link>
                ) : null}
              </div>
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

            {posts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">
                <p className="font-heading text-lg font-bold text-[#0A192F]">No posts yet</p>
                <p className="mt-2 text-sm text-slate-500">Check back soon for new articles.</p>
              </div>
            ) : (
              <div
                className={
                  view === "grid"
                    ? "grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6"
                    : "flex flex-col gap-5"
                }
              >
                {posts.map((post) => (
                  <BlogCard key={post.id} post={post} />
                ))}
              </div>
            )}

            <BlogPagination
              currentPage={page}
              totalPages={totalPages}
              buildHref={(nextPage) => buildHref(activeTopicId, nextPage)}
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
