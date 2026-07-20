"use client";

import { useMemo, useState } from "react";
import type { Course, CourseCategory } from "@/types/home";
import CourseCard from "./CourseCard";

type CoursesGridProps = {
  courses: Course[];
  categories: CourseCategory[];
};

export default function CoursesGrid({ courses, categories }: CoursesGridProps) {
  const [activeCategory, setActiveCategory] = useState(categories[0]?.id ?? "all");

  const filteredCourses = useMemo(() => {
    if (activeCategory === "all") return courses;
    return courses.filter((course) => course.category === activeCategory);
  }, [activeCategory, courses]);

  return (
    <div className="flex flex-col gap-10">
      <div className="-mx-5 flex gap-2 overflow-x-auto border-y border-black/10 px-5 sm:mx-0 sm:justify-center sm:gap-3 sm:overflow-visible sm:px-0">
        {categories.map((category) => {
          const isActive = category.id === activeCategory;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => setActiveCategory(category.id)}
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
        {filteredCourses.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>
    </div>
  );
}
