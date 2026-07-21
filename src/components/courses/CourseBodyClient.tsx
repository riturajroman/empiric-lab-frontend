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
      const batches = document.getElementById("batches");
      if (!curriculum || !batches) return;

      const curriculumTop = curriculum.getBoundingClientRect().top;
      const batchesTop = batches.getBoundingClientRect().top;
      const measuredForm = formWrapRef.current?.offsetHeight ?? 0;
      const formH =
        measuredForm > 0 ? measuredForm + SIDEBAR_CARD_GAP : formBlockHeight;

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

      // Scroll-linked handoff: form slides up as left-side batches approach sticky top
      if (batchesTop >= stickyTop + formH) {
        setExitOffset(0);
      } else if (batchesTop <= stickyTop) {
        setExitOffset(formH);
      } else {
        setExitOffset(stickyTop + formH - batchesTop);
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

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    mq.addEventListener("change", update);

    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      mq.removeEventListener("change", update);
    };
  }, [stickyTop, formBlockHeight]);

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
          <div className="flex min-w-0 flex-col gap-6 sm:gap-7">
            <CourseCurriculumBlock data={data.curriculum} />
            <CourseAboutCertificationBlock data={data.aboutCertification} />
            <CourseObjectivesBlock data={data.objectives} />
            <CourseBatchesBlock
              data={data.batches}
              quantity={quantity}
              onQuantityChange={setQuantity}
            />
            <CourseExamGuideBlock data={data.examGuide} />
            <CourseTestBlock data={data.test} />
            <CourseFaqBlock data={data.faq} />
          </div>

          {/*
            Form sticks until left-side batches approach, then scrolls up in sync
            with page scroll; batch card settles into the sticky slot.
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
