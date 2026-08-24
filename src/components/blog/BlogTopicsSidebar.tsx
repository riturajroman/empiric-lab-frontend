import Link from "next/link";
import { ChevronRight, FolderOpen, Layers } from "lucide-react";
import type { BlogTopic } from "@/types/blog";

type BlogTopicsSidebarProps = {
  heading: string;
  topics: BlogTopic[];
  activeTopicId: string;
  buildHref: (topicId: string) => string;
};

export default function BlogTopicsSidebar({
  heading,
  topics,
  activeTopicId,
  buildHref,
}: BlogTopicsSidebarProps) {
  return (
    <aside className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <h3 className="font-heading mb-4 text-xs font-bold tracking-[0.14em] text-slate-500 uppercase">
        {heading || "Blog Topics"}
      </h3>
      <nav className="flex flex-col gap-1">
        {topics.map((topic) => {
          const isActive = (topic.id || "") === (activeTopicId || "");
          return (
            <Link
              key={topic.id || "all"}
              href={buildHref(topic.id)}
              scroll={false}
              className={`group flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                isActive
                  ? "bg-secondary-700 text-white shadow-xs"
                  : "text-[#0A192F] hover:bg-slate-50 hover:text-primary-700"
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5 truncate">
                {isActive ? (
                  <FolderOpen className="size-4 shrink-0 text-white" strokeWidth={2} />
                ) : (
                  <Layers className="size-4 shrink-0 text-slate-400" strokeWidth={2} />
                )}
                <span className="truncate">{topic.label}</span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {topic.count !== undefined ? (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-600 group-hover:bg-primary-50 group-hover:text-primary-700"
                    }`}
                  >
                    {topic.count}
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
