"use client";

import { useEffect, useRef, useState } from "react";
import { Phone } from "lucide-react";
import type { CourseBodyTab } from "@/types/courses";

type CourseStickyTabsProps = {
  tabs: CourseBodyTab[];
};

/** Height of the sticky tab bar — used for scroll offset + section margin */
export const COURSE_TAB_HEIGHT = 72;

const ACTIVE_OFFSET = COURSE_TAB_HEIGHT + 20;

export default function CourseStickyTabs({ tabs }: CourseStickyTabsProps) {
  const [activeId, setActiveId] = useState(
    () => tabs.find((tab) => tab.targetId)?.targetId ?? "",
  );
  const clickLockRef = useRef(false);
  const unlockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const sectionTabs = tabs.filter((tab) => Boolean(tab.targetId));

    function getActiveFromScroll() {
      let current = sectionTabs[0]?.targetId ?? "";
      for (const tab of sectionTabs) {
        const el = document.getElementById(tab.targetId!);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= ACTIVE_OFFSET) {
          current = tab.targetId!;
        }
      }
      return current;
    }

    function onScroll() {
      if (clickLockRef.current) return;
      const next = getActiveFromScroll();
      setActiveId((prev) => (prev === next ? prev : next));
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current);
    };
  }, [tabs]);

  function scrollToSection(targetId: string) {
    const el = document.getElementById(targetId);
    if (!el) return;

    clickLockRef.current = true;
    setActiveId(targetId);
    if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current);

    const top =
      el.getBoundingClientRect().top + window.scrollY - (COURSE_TAB_HEIGHT + 12);
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });

    const unlock = () => {
      clickLockRef.current = false;
      setActiveId(targetId);
      window.removeEventListener("scrollend", unlock);
      if (unlockTimerRef.current) {
        clearTimeout(unlockTimerRef.current);
        unlockTimerRef.current = null;
      }
    };

    window.addEventListener("scrollend", unlock, { once: true });
    unlockTimerRef.current = setTimeout(unlock, 1000);
  }

  const tabClass =
    "shrink-0 cursor-pointer rounded-lg px-2.5 pt-6 pb-4 font-heading text-sm font-bold whitespace-nowrap transition-colors border-b-4 sm:px-3 sm:text-[15px]";

  return (
    <div className="sticky top-0 z-50 bg-white">
      <div className="container">
        <nav
          aria-label="Course sections"
          className="flex gap-1 justify-between overflow-x-auto border-b border-black/20 scrollbar-none sm:gap-1.5"
        >
          {tabs.map((tab) => {
            if (tab.href) {
              const isTel = tab.href.startsWith("tel:");
              return (
                <a
                  key={tab.id}
                  href={tab.href}
                  className={`${tabClass} inline-flex items-center gap-2 border-transparent text-black hover:text-secondary-700`}
                >
                  {isTel && <Phone className="size-3.5 shrink-0 sm:size-4" strokeWidth={2.2} />}
                  {tab.label}
                </a>
              );
            }

            const isActive = activeId === tab.targetId;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => tab.targetId && scrollToSection(tab.targetId)}
                className={`${tabClass} ${
                  isActive
                    ? "border-secondary-700 text-secondary-700"
                    : "border-transparent text-black hover:text-secondary-700"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
