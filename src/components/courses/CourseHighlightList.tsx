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
            className="flex items-center gap-3.5 rounded-2xl bg-white px-4 py-3.5 shadow-[0_4px_18px_rgba(15,23,42,0.08)] sm:gap-4 sm:rounded-[20px] sm:px-5 sm:py-4"
          >
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-700 shadow-[0_4px_14px_rgba(29,89,171,0.35)] sm:size-11">
              <Icon className="size-5 text-white sm:size-[22px]" strokeWidth={2} />
            </span>
            <p className="text-sm leading-snug font-semibold text-slate-900 sm:text-[15px] sm:leading-relaxed">
              {item.text}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
