"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import type { CourseCurriculumData } from "@/types/courses";
import DownloadCurriculumButton from "@/components/shared/DownloadCurriculumButton";
import CmsRichHtml from "@/components/ui/CmsRichHtml";
import {
  AccordionViewMoreButton,
  useExpandableItems,
} from "./AccordionViewMore";
import {
  ACCORDION_CONTENT,
  ACCORDION_ICON_WRAP,
  ACCORDION_ITEM,
  ACCORDION_LIST,
  ACCORDION_PANEL,
  ACCORDION_PANEL_INNER,
  ACCORDION_TITLE,
  ACCORDION_TRIGGER,
  CARD_SHELL,
  DOWNLOAD_CURRICULUM_BTN,
  SECTION_LABEL_BLUE,
} from "./courseBodyStyles";

export default function CourseCurriculumBlock({ data }: { data: CourseCurriculumData }) {
  const [openId, setOpenId] = useState(data.modules[0]?.id ?? "");
  const { visibleItems, expanded, needsToggle, remaining, toggle } =
    useExpandableItems(data.modules, 7);

  return (
    <section id="curriculum" className={CARD_SHELL}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className={SECTION_LABEL_BLUE}>{data.badge}</p>
          <h2 className="mt-3 font-heading text-xl font-bold text-slate-900 sm:text-2xl lg:text-[26px] lg:leading-snug">
            {data.title}
          </h2>
        </div>
        <DownloadCurriculumButton
          label={data.downloadLabel}
          courseTitle={data.courseTitle}
          courseId={data.courseId}
          pdfs={data.curriculumPdfs}
          className={`${DOWNLOAD_CURRICULUM_BTN} cursor-pointer`}
        />
      </div>

      <div className={ACCORDION_LIST}>
        {visibleItems.map((module) => {
          const isOpen = openId === module.id;
          return (
            <div key={module.id} className={ACCORDION_ITEM}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? "" : module.id)}
                className={ACCORDION_TRIGGER}
              >
                <span className={ACCORDION_TITLE}>{module.title}</span>
                <span className={ACCORDION_ICON_WRAP}>
                  {isOpen ? (
                    <X className="size-5" strokeWidth={2.4} />
                  ) : (
                    <Plus className="size-5" strokeWidth={2.4} />
                  )}
                </span>
              </button>
              <div
                className={`${ACCORDION_PANEL} ${
                  isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                }`}
              >
                <div className={ACCORDION_PANEL_INNER}>
                  <CmsRichHtml html={module.content} className={ACCORDION_CONTENT} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {needsToggle && (
        <AccordionViewMoreButton
          expanded={expanded}
          remaining={remaining}
          onToggle={toggle}
        />
      )}
    </section>
  );
}
