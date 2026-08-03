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
          className="flex items-start gap-2.5 text-[13px] leading-relaxed text-black sm:text-sm"
        >
          <span className="mt-0.5 inline-flex size-4.5 shrink-0 items-center justify-center rounded-full bg-[#EDE9FE]">
            <Check className="size-3 text-[#5B21B6]" strokeWidth={3} />
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
