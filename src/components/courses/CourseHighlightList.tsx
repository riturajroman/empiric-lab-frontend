import type { LucideIcon } from "lucide-react";
import {
  ArrowLeftRight,
  Box,
  Compass,
  Headphones,
  Headset,
} from "lucide-react";
import type { CourseHighlightIcon, CourseHighlightItem } from "@/types/courses";

const HIGHLIGHT_ICONS: Record<CourseHighlightIcon, LucideIcon> = {
  headset: Headset,
  box: Box,
  compass: Compass,
  headphones: Headphones,
  guide: Compass,
  swap: ArrowLeftRight,
};

type CourseHighlightListProps = {
  items: CourseHighlightItem[];
};

export default function CourseHighlightList({ items }: CourseHighlightListProps) {
  return (
    <ul className="flex flex-col gap-3 sm:gap-3.5 lg:gap-4">
      {items.map((item) => {
        const Icon = HIGHLIGHT_ICONS[item.icon];

        return (
          <li
            key={item.id}
            className="flex items-center gap-4 rounded-2xl bg-white p-1 shadow-[-1px_5px_2.5px_rgba(0,0,0,0.25)]"
          >
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-[#1D349A] shadow-[0_4px_8px_3px_rgba(0,0,0,0.15),0_1px_3px_rgba(0,0,0,0.3)]">
              <Icon className="size-6 text-white" strokeWidth={2} />
            </span>
            <p className="pr-3 font-heading text-base font-bold leading-snug text-black sm:text-lg">
              {item.text}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
