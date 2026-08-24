"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import type { Course } from "@/types/home";
import CmsIcon from "@/components/ui/CmsIcon";
import CourseStarRating from "@/components/courses/CourseStarRating";
import { DEFAULT_COURSE_LISTING_CARD } from "@/data/courseListingCard";
import { cleanDurationText } from "@/data/courseDuration";

const BLUE = "#1D59AB";

/** Figma 414:5622 reference (736×996 export) */
const FIGMA_CARD_WIDTH = 736;
const FIGMA_CARD_RADIUS = 66;
const FIGMA_BUTTON_SIZE = 209;
const FIGMA_BUTTON_RADIUS = 39;
const FIGMA_OUTER_SCOOP = 66;
const STROKE = 2;

/**
 * Notched card + nested CTA (Figma 414:5622).
 *
 * - White fill is notched and wraps behind the CTA (inner scoop).
 * - Blue stroke only follows the outer perimeter + outer scoops —
 *   never along the CTA's top/left. The CTA's own border is the single
 *   line there (no double border).
 * - Height hugs content; price shares a bottom row with the CTA.
 */
export default function CourseExploreCard({
  course,
  priority = false,
}: {
  course: Course;
  priority?: boolean;
}) {
  const wrapRef = useRef<HTMLElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  const scale = box.w > 0 ? box.w / FIGMA_CARD_WIDTH : 0.55;
  const cardRadius = Math.max(20, FIGMA_CARD_RADIUS * scale);
  const buttonSize = Math.max(64, FIGMA_BUTTON_SIZE * scale);
  const buttonRadius = Math.max(14, FIGMA_BUTTON_RADIUS * scale);
  const outerScoop = Math.max(16, FIGMA_OUTER_SCOOP * scale);
  const arrowSize = Math.max(22, 48 * scale);

  const meta = course.listingCard;
  const assuredIcon =
    meta?.assuredIcon || DEFAULT_COURSE_LISTING_CARD.assured.icon;
  const assuredLabel =
    meta?.assuredLabel || DEFAULT_COURSE_LISTING_CARD.assured.label;
  const dateIcon = meta?.dateIcon || DEFAULT_COURSE_LISTING_CARD.date.icon;
  const bonusIcon = meta?.bonusIcon || DEFAULT_COURSE_LISTING_CARD.bonus.icon;
  const durationIcon =
    meta?.durationIcon || DEFAULT_COURSE_LISTING_CARD.duration.icon;
  const starIcon = meta?.starIcon || DEFAULT_COURSE_LISTING_CARD.starIcon;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    const measure = () => setBox({ w: el.offsetWidth, h: el.offsetHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const geom =
    box.w > 0 && box.h > 0
      ? getNotchGeom(
          box.w,
          box.h,
          cardRadius,
          buttonSize,
          outerScoop,
          buttonRadius + STROKE,
          STROKE,
        )
      : null;

  return (
    <article
      ref={wrapRef}
      className="relative isolate flex flex-col"
      style={{ filter: "drop-shadow(0 12px 28px rgba(15, 23, 42, 0.12))" }}
    >
      {geom ? (
        <svg
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
          width={box.w}
          height={box.h}
          viewBox={`0 0 ${box.w} ${box.h}`}
          aria-hidden
        >
          <path d={geom.fillPath} fill="#fff" />
          <path
            d={geom.strokePath}
            fill="none"
            stroke={BLUE}
            strokeWidth={STROKE}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <div
          aria-hidden
          className="absolute inset-0 z-0 bg-white"
          style={{
            border: `${STROKE}px solid ${BLUE}`,
            borderRadius: cardRadius,
          }}
        />
      )}

      <div className="relative z-10 flex flex-col p-5">
        <div
          className="relative aspect-3/2 w-full overflow-hidden"
          style={{
            borderRadius: Math.max(18, 48 * scale),
            boxShadow: "0 10px 24px rgba(15, 23, 42, 0.16)",
          }}
        >
          <Image
            src={course.image}
            alt={course.title}
            fill
            sizes="(min-width: 1280px) 400px, (min-width: 768px) 45vw, 100vw"
            className="object-cover grayscale"
            loading={priority ? "eager" : "lazy"}
            priority={priority}
          />
          {course.earlyBirdActive ? (
            <div className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-[#0B1B33] shadow-[0_4px_14px_rgba(11,27,51,0.18)] backdrop-blur-sm border border-slate-200/90">
              <span className="text-amber-500 font-normal">🔥</span>
              <span>Early Bird</span>
              {typeof course.earlyBirdMaxUsers === "number" &&
              course.earlyBirdMaxUsers > 0 ? (
                <>
                  <span className="text-slate-300 font-normal">•</span>
                  <span className="rounded-full bg-amber-100 border border-amber-300/90 px-2 py-0.5 text-[11px] font-extrabold text-amber-950 shadow-2xs">
                    {course.earlyBirdMaxUsers}{" "}
                    {course.earlyBirdMaxUsers === 1 ? "seat" : "seats"} left
                  </span>
                </>
              ) : null}
            </div>
          ) : null}
        </div>

        <h3 className="mt-5 font-heading text-xl leading-tight font-semibold text-primary-700">
          {course.title}
        </h3>

        <div className="my-4 grid grid-cols-2 gap-x-3 gap-y-3 text-sm font-medium text-black">
          <MetaRow icon={assuredIcon} label={assuredLabel} />
          <MetaRow icon={dateIcon} label={course.date} />
          <MetaRow icon={bonusIcon} label={course.bonusLabel} />
          <MetaRow
            icon={durationIcon}
            label={
              cleanDurationText(course.trainingDuration) ||
              course.trainingDuration
            }
          />
        </div>

        <CourseStarRating
          rating={course.rating}
          icon={starIcon}
          className="mt-4"
        />

        {/* Price shares the bottom row with the CTA — no extra blank height */}
        <div
          className="mt-auto flex flex-col justify-end pt-3"
          style={{ minHeight: buttonSize / 2, paddingRight: buttonSize + 8 }}
        >
          {course.price != null && Number(course.price) > 0 ? (
            <>
              {course.earlyBirdActive &&
              course.originalPrice != null &&
              Number(course.originalPrice) > Number(course.price) ? (
                <span className="mb-0.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#EA4E1B]">
                  <span>🔥 Early Bird Price</span>
                </span>
              ) : null}
              <div className="flex flex-wrap items-baseline gap-2.5 pb-1">
                <span className="inline-flex items-baseline font-heading text-2xl font-bold text-black">
                  <span aria-hidden className="mr-0.5">
                    ₹
                  </span>
                  {Number(course.price).toLocaleString("en-IN")}
                </span>
                {course.originalPrice != null &&
                Number(course.originalPrice) > Number(course.price) ? (
                  <span className="inline-flex items-baseline font-heading text-base text-[#9CA3AF] line-through">
                    <span aria-hidden className="mr-0.5">
                      ₹
                    </span>
                    {Number(course.originalPrice).toLocaleString("en-IN")}
                  </span>
                ) : null}
              </div>
            </>
          ) : null}
        </div>
      </div>

      <Link
        href={`/${course.category}/${course.slug}`}
        aria-label={`View ${course.title}`}
        className="absolute right-1 bottom-1 z-20 inline-flex cursor-pointer items-center justify-center bg-white text-primary-700 transition hover:bg-primary-700 hover:text-white"
        style={{
          width: buttonSize,
          height: buttonSize,
          border: `${STROKE}px solid ${BLUE}`,
          borderRadius: buttonRadius,
        }}
      >
        <ArrowRight
          style={{ width: arrowSize, height: arrowSize }}
          strokeWidth={2.75}
        />
      </Link>
    </article>
  );
}

type NotchGeom = { fillPath: string; strokePath: string };

function getNotchGeom(
  W: number,
  H: number,
  R: number,
  S: number,
  G: number,
  innerG: number,
  stroke: number,
): NotchGeom {
  const o = stroke / 2;
  const L = o;
  const T = o;
  const Rt = W - o;
  const B = H - o;

  const s = Math.min(S, W * 0.45, H * 0.45);
  const r = Math.min(R, (W - s) / 2, (H - s) / 2);
  const g = Math.min(G, s * 0.4);
  const ig = Math.min(innerG, (s - g) * 0.45, s * 0.3);

  const nx = Rt - s;
  const ny = B - s;

  // Fill: full notch + inner scoop (white wraps behind CTA, no gray gap)
  const fillPath = [
    `M ${L + r} ${T}`,
    `L ${Rt - r} ${T}`,
    `A ${r} ${r} 0 0 1 ${Rt} ${T + r}`,
    `L ${Rt} ${ny - g}`,
    `A ${g} ${g} 0 0 1 ${Rt - g} ${ny}`,
    `L ${nx + ig} ${ny}`,
    `A ${ig} ${ig} 0 0 0 ${nx} ${ny + ig}`,
    `L ${nx} ${B - g}`,
    `A ${g} ${g} 0 0 1 ${nx - g} ${B}`,
    `L ${L + r} ${B}`,
    `A ${r} ${r} 0 0 1 ${L} ${B - r}`,
    `L ${L} ${T + r}`,
    `A ${r} ${r} 0 0 1 ${L + r} ${T}`,
    "Z",
  ].join(" ");

  // Stroke: outer edges + outer scoops only.
  // CTA top/left borders are owned by the button → single border in Figma.
  const strokePath = [
    `M ${L + r} ${T}`,
    `L ${Rt - r} ${T}`,
    `A ${r} ${r} 0 0 1 ${Rt} ${T + r}`,
    `L ${Rt} ${ny - g}`,
    `A ${g} ${g} 0 0 1 ${Rt - g} ${ny}`,
    // stop — CTA border continues from here
    `M ${nx} ${B - g}`,
    `A ${g} ${g} 0 0 1 ${nx - g} ${B}`,
    `L ${L + r} ${B}`,
    `A ${r} ${r} 0 0 1 ${L} ${B - r}`,
    `L ${L} ${T + r}`,
    `A ${r} ${r} 0 0 1 ${L + r} ${T}`,
  ].join(" ");

  return { fillPath, strokePath };
}

function MetaRow({ icon, label }: { icon: string; label: string }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <CmsIcon
        icon={icon}
        className="size-4 shrink-0 text-primary-700"
        imageSize={16}
      />
      <span className="leading-snug">{label}</span>
    </span>
  );
}
