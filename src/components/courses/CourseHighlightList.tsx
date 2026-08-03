"use client";

import CmsIcon from "@/components/ui/CmsIcon";
import type { CourseHighlightItem } from "@/types/courses";

type CourseHighlightListProps = {
  items: CourseHighlightItem[];
};

export default function CourseHighlightList({ items }: CourseHighlightListProps) {
  return (
    <ul className="flex flex-col gap-3 sm:gap-3.5 lg:gap-4">
      {items.map((item) => (
        <li key={item.id} className="flex items-center gap-4">
          <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-[#1D349A] shadow-[0_4px_8px_3px_rgba(0,0,0,0.15),0_1px_3px_rgba(0,0,0,0.3)]">
            <CmsIcon icon={item.icon} className="size-6 text-white" strokeWidth={2} />
          </span>
          <p className="pr-3 font-heading text-base leading-snug font-medium text-black">{item.text}</p>
        </li>
      ))}
    </ul>
  );
}
