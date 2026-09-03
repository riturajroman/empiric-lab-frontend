"use client";

import Link from "next/link";
import { Eye, ArrowLeft, ExternalLink, Edit3 } from "lucide-react";
import { StatusBadge } from "@/components/admin/ui";
import type { ContentStatus } from "@/lib/admin-api";

type AdminPreviewToolbarProps = {
  courseId: string;
  courseTitle: string;
  courseSlug: string;
  categorySlug: string;
  categoryName?: string;
  status: ContentStatus;
};

export function AdminPreviewToolbar({
  courseId,
  courseTitle,
  courseSlug,
  categorySlug,
  categoryName,
  status,
}: AdminPreviewToolbarProps) {
  const publicUrl = `/${categorySlug}/${courseSlug}`;

  return (
    <aside
      aria-label="Admin course preview toolbar"
      className="sticky top-0 z-500 w-full border-b border-slate-800 bg-slate-900/95 text-white shadow-xl backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-700/20 text-primary-400 border border-primary-500/30">
            <Eye className="size-4.5" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary-400">
                Course Preview
              </span>
              <StatusBadge status={status} />
            </div>
            <p className="text-xs text-slate-300 truncate font-medium mt-0.5">
              {courseTitle}{" "}
              <span className="text-slate-500">
                ({categoryName || categorySlug})
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href={`/admin/courses/${courseId}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 hover:text-white transition border border-slate-700 shadow-xs"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to Editor</span>
          </Link>
          <Link
            href={`/admin/courses/${courseId}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-600 transition shadow-xs"
          >
            <Edit3 className="size-3.5" />
            <span>Edit Course</span>
          </Link>
          {status === "PUBLISHED" ? (
            <a
              href={publicUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700/30 border border-emerald-500/40 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-700/50 hover:text-white transition"
            >
              <span>Live URL</span>
              <ExternalLink className="size-3.5" />
            </a>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
