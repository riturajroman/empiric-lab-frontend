"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Flame,
  HelpCircle,
  Link as LinkIcon,
  MessageSquare,
  Plus,
  RotateCcw,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import type { FaqItem } from "@/data/faqsPageData";
import { CONTACT_FORM_HREF } from "@/lib/contact-href";

interface FaqsAccordionListProps {
  items: FaqItem[];
  searchQuery: string;
  onClearSearch: () => void;
}

/** Formats answer markdown-like syntax (**bold**, bullet lists, links) safely into React nodes */
function formatAnswerText(text: string) {
  // Split lines
  const lines = text.split("\n");

  return (
    <div className="space-y-3">
      {lines.map((line, lineIdx) => {
        const trimmed = line.trim();
        if (!trimmed) return null;

        // Check if line is a bullet item
        const isBullet = trimmed.startsWith("• ") || trimmed.startsWith("- ");
        const content = isBullet ? trimmed.replace(/^[•-]\s*/, "") : trimmed;

        // Process bold and links inside content
        const parts = parseInlineFormatting(content);

        if (isBullet) {
          return (
            <div key={lineIdx} className="flex items-start gap-2.5 pl-1">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-secondary-700" />
              <div className="text-sm leading-relaxed text-slate-700 sm:text-[15px]">
                {parts}
              </div>
            </div>
          );
        }

        return (
          <p
            key={lineIdx}
            className="text-sm leading-relaxed text-slate-700 sm:text-[15px]"
          >
            {parts}
          </p>
        );
      })}
    </div>
  );
}

function parseInlineFormatting(text: string): React.ReactNode[] {
  // Matches [Label](URL) and **bold**
  const regex = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g;
  const parts = text.split(regex);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      const inner = part.slice(2, -2);
      return (
        <strong key={index} className="font-semibold text-slate-900">
          {inner}
        </strong>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      return (
        <Link
          key={index}
          href={href}
          className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 transition hover:text-secondary-700 hover:decoration-secondary-500"
        >
          {label}
        </Link>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

export default function FaqsAccordionList({
  items,
  searchQuery,
  onClearSearch,
}: FaqsAccordionListProps) {
  const [openId, setOpenId] = useState<string | null>(
    () => items[0]?.id ?? null,
  );

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedbackState, setFeedbackState] = useState<
    Record<string, "yes" | "no">
  >({});

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  const handleCopyLink = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.hash = id;
      navigator.clipboard?.writeText?.(url.toString());
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2500);
    }
  };

  const handleFeedback = (
    e: React.MouseEvent,
    id: string,
    val: "yes" | "no",
  ) => {
    e.stopPropagation();
    setFeedbackState((prev) => ({
      ...prev,
      [id]: val,
    }));
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200/90 bg-white p-8 text-center shadow-xs sm:p-12">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 shadow-2xs">
          <HelpCircle className="size-8" strokeWidth={1.8} />
        </div>
        <h3 className="mt-4 font-heading text-xl font-bold text-[#0B1B33]">
          No matching questions found
        </h3>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          We couldn&apos;t find any FAQs matching &ldquo;
          <span className="font-semibold text-slate-800">{searchQuery}</span>
          &rdquo;. Try searching for broader terms or reach out to our team directly.
        </p>

        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onClearSearch}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
          >
            <RotateCcw className="size-4" />
            <span>Reset Search</span>
          </button>
          <Link
            href={CONTACT_FORM_HREF}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-secondary-700 px-6 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-[#d84313]"
          >
            <MessageSquare className="size-4" />
            <span>Ask Our Advisors</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {items.map((item) => {
        const isOpen = openId === item.id;
        const isCopied = copiedId === item.id;
        const feedback = feedbackState[item.id];

        return (
          <div
            key={item.id}
            id={item.id}
            className={`group rounded-2xl border bg-white transition-all duration-300 ${
              isOpen
                ? "border-primary-700/40 shadow-[0_10px_30px_rgba(29,89,171,0.08)] ring-1 ring-primary-700/20"
                : "border-slate-200/90 shadow-2xs hover:border-primary-700/30 hover:shadow-sm"
            }`}
          >
            {/* Accordion Trigger Header */}
            <button
              type="button"
              onClick={() => toggleItem(item.id)}
              aria-expanded={isOpen}
              className="flex w-full cursor-pointer items-start justify-between gap-4 p-5 text-left sm:p-6"
            >
              <div className="flex-1">
                {/* Meta Badges */}
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-md bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-800">
                    {item.categoryName}
                  </span>

                  {item.popular && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                      <Flame className="size-3 text-amber-600" />
                      Popular
                    </span>
                  )}
                </div>

                {/* Question */}
                <h3 className="font-heading text-base font-bold text-[#0B1B33] transition-colors group-hover:text-primary-700 sm:text-lg">
                  {item.question}
                </h3>
              </div>

              {/* Expand / Collapse Icon */}
              <div
                className={`mt-1 flex size-9 shrink-0 items-center justify-center rounded-xl transition-all duration-300 sm:size-10 ${
                  isOpen
                    ? "bg-primary-700 text-white shadow-xs rotate-45"
                    : "bg-slate-100 text-slate-600 group-hover:bg-primary-50 group-hover:text-primary-700"
                }`}
              >
                <Plus className="size-5" strokeWidth={2.4} />
              </div>
            </button>

            {/* Expandable Content Area */}
            <div
              className={`grid transition-all duration-300 ease-in-out ${
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <div className="border-t border-slate-100 px-5 pt-4 pb-6 sm:px-6 sm:pb-6">
                  {/* Formatted Answer */}
                  <div className="prose max-w-none text-slate-700">
                    {formatAnswerText(item.answer)}
                  </div>

                  {/* Micro actions: Copy Link & Helpful Feedback */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 text-xs text-slate-500">
                    {/* Share / Copy Link */}
                    <button
                      type="button"
                      onClick={(e) => handleCopyLink(e, item.id)}
                      className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-slate-500 transition hover:text-primary-700"
                      title="Copy link to this answer"
                    >
                      {isCopied ? (
                        <>
                          <Check className="size-3.5 text-emerald-600" />
                          <span className="font-semibold text-emerald-600">Link Copied!</span>
                        </>
                      ) : (
                        <>
                          <LinkIcon className="size-3.5" />
                          <span>Copy link</span>
                        </>
                      )}
                    </button>

                    {/* Was this helpful? */}
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500 font-medium">Was this helpful?</span>
                      {feedback ? (
                        <span className="font-semibold text-emerald-600">
                          Thanks for your feedback!
                        </span>
                      ) : (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => handleFeedback(e, item.id, "yes")}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200/90 bg-white px-2 py-1 text-slate-600 transition hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700"
                            aria-label="Yes, helpful"
                          >
                            <ThumbsUp className="size-3" />
                            <span>Yes</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleFeedback(e, item.id, "no")}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200/90 bg-white px-2 py-1 text-slate-600 transition hover:border-rose-500 hover:bg-rose-50 hover:text-rose-700"
                            aria-label="No, not helpful"
                          >
                            <ThumbsDown className="size-3" />
                            <span>No</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
