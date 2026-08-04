"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import type { CourseAboutCertificationData } from "@/types/courses";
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
  SECTION_LABEL_BLUE,
} from "./courseBodyStyles";

export default function CourseAboutCertificationBlock({
  data,
}: {
  data: CourseAboutCertificationData;
}) {
  const [openId, setOpenId] = useState(data.items[0]?.id ?? "");
  const { visibleItems, expanded, needsToggle, remaining, toggle } =
    useExpandableItems(data.items, 7);

  return (
    <section id="about-certification" className={CARD_SHELL}>
      <p className={SECTION_LABEL_BLUE}>{data.badge}</p>
      <h2 className="mt-3 font-heading text-xl font-bold text-slate-900 sm:text-2xl lg:text-[26px] lg:leading-snug">
        {data.title}
      </h2>

      <div className={ACCORDION_LIST}>
        {visibleItems.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id} className={ACCORDION_ITEM}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? "" : item.id)}
                className={ACCORDION_TRIGGER}
              >
                <span className={ACCORDION_TITLE}>{item.title}</span>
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
                  <CmsRichHtml html={item.content} className={ACCORDION_CONTENT} />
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
