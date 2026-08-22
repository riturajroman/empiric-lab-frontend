"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronsDown } from "lucide-react";
import AuthModal from "@/components/auth/AuthModal";
import CmsRichHtml from "@/components/ui/CmsRichHtml";
import { useOptionalSiteAuth } from "@/contexts/SiteAuthContext";
import type { InterviewQaItem } from "@/types/interview-questions";

type Level = "beginner" | "advanced";

const PREVIEW_COUNT = 5;

export default function InterviewQaPanel({
  title,
  beginner,
  advanced,
  beginnerHeading = "Beginner",
  advancedHeading = "Advanced",
  viewMoreLabel = "View all questions",
}: {
  title: string;
  beginner: InterviewQaItem[];
  advanced: InterviewQaItem[];
  beginnerHeading?: string;
  advancedHeading?: string;
  viewMoreLabel?: string;
}) {
  const [level, setLevel] = useState<Level>("beginner");
  const [openId, setOpenId] = useState<string | null>(beginner[0]?.id ?? null);
  const [authOpen, setAuthOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const siteAuth = useOptionalSiteAuth();

  const isLoggedIn = Boolean(siteAuth?.user);

  // Empty CMS strings must not wipe defaults (`""` is not `undefined`).
  const beginnerLabel = beginnerHeading.trim() || "Beginner";
  const advancedLabel = advancedHeading.trim() || "Advanced";
  const moreLabel = viewMoreLabel.trim() || "View all questions";

  const items = level === "beginner" ? beginner : advanced;
  const visible = useMemo(
    () => (expanded && isLoggedIn ? items : items.slice(0, PREVIEW_COUNT)),
    [items, expanded, isLoggedIn],
  );
  const hasMore = items.length > PREVIEW_COUNT;
  // Guests always see the CTA (opens login). Logged-in users see it until expanded.
  const showViewMore = !isLoggedIn || (hasMore && !expanded);
  const levelHeading = level === "beginner" ? beginnerLabel : advancedLabel;

  function switchLevel(next: Level) {
    setLevel(next);
    const list = next === "beginner" ? beginner : advanced;
    setOpenId(list[0]?.id ?? null);
    // Keep expanded state across tabs once unlocked.
  }

  async function handleViewMore() {
    const sessionUser = siteAuth?.user ?? (await siteAuth?.ensureUser());
    if (sessionUser) {
      setExpanded(true);
      return;
    }
    setAuthOpen(true);
  }

  return (
    <>
      <div className="rounded-3xl border border-[#E8EEF5] bg-[#F7F9FC] p-5 shadow-[0_12px_36px_rgba(15,23,42,0.05)] sm:p-7 lg:p-8">
        <h3 className="font-heading text-xl font-bold tracking-tight text-[#0B1B33] sm:text-2xl">
          {title}
        </h3>

        <div
          className="mt-5 inline-flex rounded-xl border border-[#D7E4F4] bg-white p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]"
          role="tablist"
          aria-label="Question difficulty"
        >
          {(
            [
              { key: "beginner" as const, label: beginnerLabel },
              { key: "advanced" as const, label: advancedLabel },
            ] as const
          ).map(({ key, label }) => {
            const active = level === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => switchLevel(key)}
                className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-semibold transition duration-300 sm:px-5 ${
                  active
                    ? "bg-[#EEF5FF] text-primary-700 shadow-[0_2px_8px_rgba(29,89,171,0.12)]"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <p className="mt-5 text-sm font-semibold tracking-wide text-[#475569]">
          {levelHeading}
        </p>

        <div className="mt-3 flex flex-col gap-3">
          {visible.map((item, index) => {
            const open = openId === item.id;
            return (
              <div key={item.id}>
                <div
                  className={`rounded-xl border bg-white transition-[border-color,box-shadow] duration-300 ease-out ${
                    open
                      ? "border-primary-700/35 shadow-[0_8px_24px_rgba(29,89,171,0.08)]"
                      : "border-[#E8EEF5] shadow-[0_2px_10px_rgba(15,23,42,0.03)]"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenId(open ? null : item.id)}
                    className="flex w-full cursor-pointer items-center gap-3 px-4 py-3.5 text-left sm:px-5 sm:py-4"
                  >
                    <span className="min-w-0 flex-1 font-heading text-[15px] leading-snug font-bold text-[#0B1B33] sm:text-base">
                      {index + 1}. {item.question}
                    </span>
                    <ChevronDown
                      className={`size-5 shrink-0 text-[#64748B] transition-transform duration-300 ease-out ${
                        open ? "rotate-180 text-primary-700" : ""
                      }`}
                      strokeWidth={2.25}
                    />
                  </button>

                  <div
                    className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                      open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <div
                        className={`border-t px-4 pt-3 pb-4 transition-opacity duration-300 ease-out sm:px-5 sm:pb-5 ${
                          open
                            ? "border-primary-700/20 opacity-100"
                            : "border-transparent opacity-0"
                        }`}
                      >
                        <CmsRichHtml
                          html={item.answer}
                          className="text-sm leading-7 text-[#475569] sm:text-[15px] [&_p]:my-0"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {showViewMore ? (
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={handleViewMore}
              className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#0B1B33] underline underline-offset-4 transition hover:text-primary-700"
            >
              {moreLabel}
              <ChevronsDown className="size-4" strokeWidth={2.25} />
            </button>
          </div>
        ) : null}
      </div>

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={(user) => {
          siteAuth?.setUser(user);
          setExpanded(true);
        }}
      />
    </>
  );
}
