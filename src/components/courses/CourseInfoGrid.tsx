import type { CourseInfoItem } from "@/types/courses";
import { COURSE_ICON_MAP, INFO_TONE_STYLES } from "./courseStyles";

type CourseInfoGridProps = {
  items: CourseInfoItem[];
};

export default function CourseInfoGrid({ items }: CourseInfoGridProps) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
      {items.map((item) => {
        const Icon = COURSE_ICON_MAP[item.icon];
        const tone = INFO_TONE_STYLES[item.tone];

        return (
          <div
            key={item.id}
            className="flex min-w-0 items-center gap-2.5 rounded-xl border border-[#EEF2F6] bg-white px-2.5 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:gap-3 sm:rounded-2xl sm:px-3 sm:py-3.5"
          >
            <span
              className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full sm:size-10 ${tone.bg}`}
            >
              {Icon && <Icon className={`size-4 sm:size-[18px] ${tone.icon}`} strokeWidth={2} />}
            </span>
            <div className="min-w-0">
              <p className="text-[11px] leading-tight text-[#64748B] sm:text-[12px]">{item.label}</p>
              <p className="mt-0.5 truncate text-[13px] font-bold text-[#001533] sm:text-[14px]">
                {item.value}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
