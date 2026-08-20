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
  const hidden = (key: CourseBodyData["hiddenSections"][number]) => data.hiddenSections?.includes(key) ?? false;
  const showOverview = !hidden("overview");
  const showCurriculum = !hidden("curriculum");
  const showBatches = !hidden("batches");
  const showAbout = !hidden("about");
  const showObjectives = !hidden("objectives");
  const showExamGuide = !hidden("exam");
  const showTest = !hidden("test");
  const showFaq = !hidden("faq");

  const [isSticky, setIsSticky] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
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
      const desktop = mq.matches;
      setIsDesktop(desktop);
      if (!desktop) {
        setIsSticky(false);
        setExitOffset(0);
        return;
      }

      // Curriculum is usually the first left-column section, but it can be hidden
      // (draft) — fall back through the next anchors, then the column itself, so
      // the sticky math still has something to measure against.
      const anchor =
        document.getElementById("curriculum") ??
        document.getElementById("batches") ??
        document.getElementById("about-certification") ??
        document.getElementById("learning-objectives") ??
        leftColRef.current;
      const leftCol = leftColRef.current;
      if (!anchor || !leftCol) return;

      const curriculumTop = anchor.getBoundingClientRect().top;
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

      // When batches is disabled/draft: keep form sticky with zero slide offset
      if (!showBatches) {
        setExitOffset(0);
        return;
      }

      /*
        While #batches is still on the left, clip the sidebar to the form only.
        After the schedule has left the sticky zone, slide the upcoming-batch
        card in over the next form-height of scroll (same motion as before).
        Fall back to mid-column progress when #batches is missing.
      */
      const batchesEl = document.getElementById("batches");
      if (batchesEl) {
        const batchesBottom = batchesEl.getBoundingClientRect().bottom;
        const handoffStart = stickyTop;
        const handoffEnd = stickyTop - formH;
        if (batchesBottom > handoffStart) {
          setExitOffset(0);
        } else if (batchesBottom <= handoffEnd) {
          setExitOffset(formH);
        } else {
          const handoff = (handoffStart - batchesBottom) / Math.max(1, formH);
          setExitOffset(formH * Math.min(1, Math.max(0, handoff)));
        }
        return;
      }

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
      if (progress <= 0.45) setExitOffset(0);
      else setExitOffset(formH * Math.min(1, Math.max(0, (progress - 0.45) / 0.55)));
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
  }, [stickyTop, formBlockHeight, batchHeight, showBatches]);

  const handoffT =
    showBatches && formBlockHeight > 0
      ? Math.min(1, Math.max(0, exitOffset / formBlockHeight))
      : 0;
  const clippedHeight =
    isDesktop && formBlockHeight > 0
      ? showBatches
        ? formBlockHeight * (1 - handoffT) + batchHeight * handoffT
        : formBlockHeight
      : undefined;

  return (
    <section className="relative bg-gray-100">

      <CourseStickyTabs tabs={data.tabs} />

      <div className="container relative pt-8 pb-12 sm:pt-10 sm:pb-14 lg:pt-12 lg:pb-18">
        {showOverview ? (
          <div className="grid grid-cols-1 items-center gap-8 sm:gap-10 md:grid-cols-[minmax(0,1.65fr)_minmax(260px,0.9fr)] md:gap-8 lg:gap-10 xl:gap-12">
            <CourseOverviewBlock data={data.overview} />
            <CourseCertificateCard data={data.certificate} />
          </div>
        ) : (
          <div className="mx-auto max-w-md md:mx-0 md:ml-auto md:max-w-sm">
            <CourseCertificateCard data={data.certificate} />
          </div>
        )}

        <div className="mt-12 grid grid-cols-1 items-start gap-10 sm:mt-14 lg:mt-16 lg:grid-cols-[minmax(0,1fr)_minmax(240px,300px)] lg:items-stretch lg:gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(250px,320px)] xl:gap-10">
          <div ref={leftColRef} className="flex min-w-0 flex-col gap-12 sm:gap-14 lg:gap-16">
            {showCurriculum && <CourseCurriculumBlock data={data.curriculum} />}
            {showBatches && (
              <CourseBatchesBlock
                data={data.batches}
                courseTitle={data.courseTitle || data.curriculum.courseTitle}
                courseId={data.courseId || data.curriculum.courseId}
                courseSlug={data.courseSlug}
                categorySlug={data.categorySlug}
                pdfs={data.curriculumPdfs || data.curriculum.curriculumPdfs}
              />
            )}
            {showAbout && <CourseAboutCertificationBlock data={data.aboutCertification} />}
            {showObjectives && <CourseObjectivesBlock data={data.objectives} />}
            {showExamGuide && <CourseExamGuideBlock data={data.examGuide} />}
            {showTest && (
              <CourseTestBlock
                data={data.test}
                courseTitle={data.courseTitle || data.curriculum.courseTitle}
                courseId={data.courseId || data.curriculum.courseId}
              />
            )}
            {showFaq && <CourseFaqBlock data={data.faq} />}
          </div>

          {/*
            Desktop: form only while the left batch schedule is in view.
            After that section scrolls out, the upcoming-batch card slides up.
          */}
          <aside className="relative min-w-0 lg:h-full">
            <div
              className={
                isSticky
                  ? "lg:sticky lg:z-30 lg:overflow-hidden"
                  : "lg:overflow-hidden"
              }
              style={
                isDesktop
                  ? {
                      ...(isSticky ? { top: stickyTop } : {}),
                      height: clippedHeight,
                    }
                  : undefined
              }
            >
              <div
                style={
                  isDesktop
                    ? {
                        transform: `translateY(-${exitOffset}px)`,
                        willChange: "transform",
                      }
                    : undefined
                }
              >
                <div ref={formWrapRef}>
                  <CourseInquiryForm
                    data={data.inquiryForm}
                    context={{
                      origin: "course",
                      courseTitle: data.courseTitle || data.curriculum.courseTitle,
                      courseId: data.courseId || data.curriculum.courseId,
                      categorySlug: data.categorySlug,
                    }}
                  />
                </div>
                {showBatches && (
                  <div ref={batchWrapRef} className="mt-5">
                    <CourseBatchSummaryCard
                      data={data.batchSummary}
                      courseId={data.courseId || data.curriculum.courseId}
                      courseSlug={data.courseSlug}
                      categorySlug={data.categorySlug}
                      courseTitle={data.courseTitle || data.curriculum.courseTitle}
                    />
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
