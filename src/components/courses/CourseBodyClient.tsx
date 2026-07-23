"use client";

import { useEffect, useRef, useState } from "react";
import type { CourseBodyData } from "@/types/courses";
import CourseAboutCertificationBlock from "./CourseAboutCertificationBlock";
import CourseBatchSummaryCard from "./CourseBatchSummaryCard";
import CourseBatchesBlock from "./CourseBatchesBlock";
import CourseCertificateCard from "./CourseCertificateCard";
import CourseCurriculumBlock from "./CourseCurriculumBlock";
import CourseExamGuideBlock from "./CourseExamGuideBlock";
import CourseFaqBlock from "./CourseFaqBlock";
import CourseInquiryForm from "./CourseInquiryForm";
import CourseObjectivesBlock from "./CourseObjectivesBlock";
import CourseOverviewBlock from "./CourseOverviewBlock";
import CourseStickyTabs, { COURSE_TAB_HEIGHT } from "./CourseStickyTabs";
import CourseTestBlock from "./CourseTestBlock";

type CourseBodyClientProps = {
  data: CourseBodyData;
};

/** Gap between sticky tabs and sticky sidebar cards */
const SIDEBAR_TOP_GAP = 20;
/** Space between form and batch card */
const SIDEBAR_CARD_GAP = 20;

export default function CourseBodyClient({ data }: CourseBodyClientProps) {
  const [quantity, setQuantity] = useState(1);
  const [isSticky, setIsSticky] = useState(false);
  const [exitOffset, setExitOffset] = useState(0);
  const [formBlockHeight, setFormBlockHeight] = useState(0);
  const [batchHeight, setBatchHeight] = useState(0);

  const leftColRef = useRef<HTMLDivElement>(null);
  const formWrapRef = useRef<HTMLDivElement>(null);
  const batchWrapRef = useRef<HTMLDivElement>(null);

  const stickyTop = COURSE_TAB_HEIGHT + SIDEBAR_TOP_GAP;

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");

    function measure() {
      if (formWrapRef.current) {
        setFormBlockHeight(formWrapRef.current.offsetHeight + SIDEBAR_CARD_GAP);
      }
      if (batchWrapRef.current) {
        setBatchHeight(batchWrapRef.current.offsetHeight);
      }
    }

    function update() {
      if (!mq.matches) {
        setIsSticky(false);
        setExitOffset(0);
        return;
      }

      const curriculum = document.getElementById("curriculum");
      const leftCol = leftColRef.current;
      if (!curriculum || !leftCol) return;

      const curriculumTop = curriculum.getBoundingClientRect().top;
      const measuredForm = formWrapRef.current?.offsetHeight ?? 0;
      const formH =
        measuredForm > 0 ? measuredForm + SIDEBAR_CARD_GAP : formBlockHeight;
      const measuredBatch = batchWrapRef.current?.offsetHeight ?? batchHeight;

      // Before curriculum: sidebar scrolls normally
      if (curriculumTop > stickyTop) {
        setIsSticky(false);
        setExitOffset(0);
        return;
      }

      setIsSticky(true);

      if (formH <= 0) {
        setExitOffset(0);
        return;
      }

      /*
        50/50 handoff across the left column scroll range:
        - First half → inquiry form stays in the sticky slot
        - Second half → form slides up; batch summary settles in
        Independent of where #batches sits in the left column.
      */
      const leftRect = leftCol.getBoundingClientRect();
      const stickyTravel = Math.max(
        1,
        leftCol.offsetHeight - Math.max(measuredBatch, formH),
      );
      const scrolledPast = Math.min(
        stickyTravel,
        Math.max(0, stickyTop - leftRect.top),
      );
      const progress = scrolledPast / stickyTravel;

      if (progress <= 0.5) {
        setExitOffset(0);
      } else {
        const handoff = (progress - 0.5) / 0.5;
        setExitOffset(formH * Math.min(1, Math.max(0, handoff)));
      }
    }

    measure();
    update();

    const ro = new ResizeObserver(() => {
      measure();
      update();
    });
    if (formWrapRef.current) ro.observe(formWrapRef.current);
    if (batchWrapRef.current) ro.observe(batchWrapRef.current);
    if (leftColRef.current) ro.observe(leftColRef.current);

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    mq.addEventListener("change", update);

    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      mq.removeEventListener("change", update);
    };
  }, [stickyTop, formBlockHeight, batchHeight]);

  const stackHeight = formBlockHeight + batchHeight;
  const visibleHeight =
    isSticky && stackHeight > 0 ? Math.max(batchHeight, stackHeight - exitOffset) : undefined;

  return (
    <section className="relative bg-gray-50">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-0 w-full max-w-180 bg-cover bg-left bg-no-repeat lg:w-[58%]"
        style={{ backgroundImage: "url(/images/course-detail/bg.svg)" }}
      />

      <CourseStickyTabs tabs={data.tabs} />

      <div className="container relative pt-7 pb-10 sm:pt-8 sm:pb-12 lg:pt-10 lg:pb-16">
        <div className="grid grid-cols-1 items-start gap-5 sm:gap-6 md:grid-cols-[minmax(0,1.65fr)_minmax(260px,0.9fr)] md:gap-6 lg:gap-7 xl:gap-8">
          <CourseOverviewBlock data={data.overview} />
          <CourseCertificateCard data={data.certificate} />
        </div>

        <div className="mt-6 grid grid-cols-1 items-start gap-6 sm:mt-7 lg:mt-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.85fr)] lg:items-stretch lg:gap-7 xl:gap-8">
          <div ref={leftColRef} className="flex min-w-0 flex-col gap-6 sm:gap-7">
            <CourseCurriculumBlock data={data.curriculum} />
            <CourseBatchesBlock
              data={data.batches}
              quantity={quantity}
              onQuantityChange={setQuantity}
            />
            <CourseAboutCertificationBlock data={data.aboutCertification} />
            <CourseObjectivesBlock data={data.objectives} />
            <CourseExamGuideBlock data={data.examGuide} />
            <CourseTestBlock data={data.test} />
            <CourseFaqBlock data={data.faq} />
          </div>

          {/*
            Form sticks for the first ~50% of left-column scroll, then hands
            off to the batch summary for the remaining ~50%.
          */}
          <aside className="relative min-w-0 lg:h-full">
            <div
              className={isSticky ? "lg:sticky lg:z-30 lg:overflow-hidden" : ""}
              style={
                isSticky
                  ? {
                      top: stickyTop,
                      height: visibleHeight,
                    }
                  : undefined
              }
            >
              <div
                style={
                  isSticky
                    ? {
                        transform: `translateY(-${exitOffset}px)`,
                        willChange: "transform",
                      }
                    : undefined
                }
              >
                <div ref={formWrapRef}>
                  <CourseInquiryForm data={data.inquiryForm} />
                </div>
                <div ref={batchWrapRef} className="mt-5">
                  <CourseBatchSummaryCard
                    data={data.batchSummary}
                    quantity={quantity}
                    onQuantityChange={setQuantity}
                  />
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
