"use client";

import { useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ChevronDown } from "lucide-react";
import type { Course, CourseCategory } from "@/types/home";
import CourseCard from "./CourseCard";

const INITIAL_COUNT = 6;
/** Match sticky header clearance used by scroll-mt-28 */
const SCROLL_OFFSET = 112;

type CoursesGridProps = {
  courses: Course[];
  categories: CourseCategory[];
};

export default function CoursesGrid({ courses, categories }: CoursesGridProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [activeCategory, setActiveCategory] = useState(categories[0]?.id ?? "all");
  const [expanded, setExpanded] = useState(false);

  const filteredCourses = useMemo(() => {
    if (activeCategory === "all") return courses;
    return courses.filter((course) => course.category === activeCategory);
  }, [activeCategory, courses]);

  const visibleCourses = expanded
    ? filteredCourses
    : filteredCourses.slice(0, INITIAL_COUNT);
  const canExpand = filteredCourses.length > INITIAL_COUNT;

  function handleCategoryChange(categoryId: string) {
    setActiveCategory(categoryId);
    setExpanded(false);
  }

  function handleToggleExpand() {
    if (expanded) {
      const el = rootRef.current;
      const targetTop = el
        ? el.getBoundingClientRect().top + window.scrollY - SCROLL_OFFSET
        : window.scrollY;

      // Collapse + restore scroll in one turn so the footer never flashes.
      flushSync(() => {
        setExpanded(false);
      });
      window.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
      return;
    }
    setExpanded(true);
  }

  return (
    <div ref={rootRef} className="flex scroll-mt-28 flex-col gap-10">
      <div className="-mx-5 flex gap-2 overflow-x-auto border-y border-black/10 px-5 sm:mx-0 sm:justify-center sm:gap-3 sm:overflow-visible sm:px-0">
        {categories.map((category) => {
          const isActive = category.id === activeCategory;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => handleCategoryChange(category.id)}
              className={`shrink-0 rounded-lg px-4 py-4 font-heading text-base font-bold whitespace-nowrap transition-colors sm:text-lg cursor-pointer ${
                isActive
                  ? "border-b-4 border-secondary-700 text-secondary-700"
                  : "text-black hover:text-secondary-700"
              }`}
            >
              {category.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
        {visibleCourses.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>

      {canExpand && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={handleToggleExpand}
            aria-expanded={expanded}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#D7E4F4] bg-white px-5 py-2.5 text-sm font-bold text-primary-700 transition hover:border-primary-700/30 hover:bg-[#F4F8FD]"
          >
            {expanded ? "Show less" : "View more"}
            <ChevronDown
              className={`size-4 transition duration-300 ${expanded ? "rotate-180" : ""}`}
              strokeWidth={2.4}
            />
          </button>
        </div>
      )}
    </div>
  );
}
