"use client";

import { useEffect, useRef, useState } from "react";
import type { CourseBodyTab } from "@/types/courses";

type CourseStickyTabsProps = {
  tabs: CourseBodyTab[];
};

/** Height of the sticky tab bar — used for scroll offset + section margin */
export const COURSE_TAB_HEIGHT = 86;

const ACTIVE_OFFSET = COURSE_TAB_HEIGHT + 20;

export default function CourseStickyTabs({ tabs }: CourseStickyTabsProps) {
  const [activeId, setActiveId] = useState(tabs[0]?.targetId ?? "");
  const clickLockRef = useRef(false);
  const unlockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function getActiveFromScroll() {
      let current = tabs[0]?.targetId ?? "";
      for (const tab of tabs) {
        const el = document.getElementById(tab.targetId);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= ACTIVE_OFFSET) {
          current = tab.targetId;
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

  return (
    <div className="sticky top-0 z-50 bg-white">
      <div className="container">
        <nav
          aria-label="Course sections"
          className="flex gap-2 overflow-x-auto border-b border-black/20 scrollbar-none sm:gap-2.5"
        >
          {tabs.map((tab) => {
            const isActive = activeId === tab.targetId;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => scrollToSection(tab.targetId)}
                className={`shrink-0 cursor-pointer rounded-lg px-4 pt-8 pb-6 font-heading text-lg font-bold whitespace-nowrap transition-colors ${
                  isActive
                    ? "border-b-5 border-secondary-700 text-secondary-700"
                    : "border-b-5 border-transparent text-black hover:text-secondary-700"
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
