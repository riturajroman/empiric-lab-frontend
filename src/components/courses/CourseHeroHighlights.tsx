import { Check } from "lucide-react";

type CourseHeroHighlightsProps = {
  items: string[];
};

export default function CourseHeroHighlights({ items }: CourseHeroHighlightsProps) {
  return (
    <ul className="flex flex-col gap-2.5 sm:gap-3">
      {items.map((item, index) => (
        <li
          key={`highlight-${index}`}
          className="flex items-start gap-2.5 text-[13px] leading-relaxed text-[#475569] sm:text-sm"
        >
          <span className="mt-0.5 inline-flex size-[18px] shrink-0 items-center justify-center rounded-full bg-[#7C3AED]">
            <Check className="size-3 text-white" strokeWidth={3} />
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
