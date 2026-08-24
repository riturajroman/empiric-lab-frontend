"use client";

import Link from "next/link";
import HashScrollLink from "@/components/ui/HashScrollLink";
import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  Brain,
  ChevronDown,
  ChevronRight,
  Layers,
  Menu,
  RefreshCw,
  Rocket,
  type LucideIcon,
} from "lucide-react";
import type { CoursesMegaMenuData, MegaMenuCategory } from "@/types/category";
import { cleanDurationText } from "@/data/courseDuration";

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  safe: Rocket,
  pmi: Brain,
  kanban: Layers,
  agile: RefreshCw,
};

function resolveActiveSlug(categories: MegaMenuCategory[], pathname: string): string {
  const match = categories.find(
    (category) => pathname === category.href || pathname.startsWith(`${category.href}/`),
  );
  return match?.slug ?? categories[0]?.slug ?? "";
}

function pointInRect(x: number, y: number, rect: DOMRect) {
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

/**
 * Hover mega menu — open only while the pointer is on the All Courses button
 * or the white card (not full viewport width). One pixel outside the card closes it.
 */
export default function CoursesMegaMenu({ data }: { data: CoursesMegaMenuData }) {
  const pathname = usePathname();
  const routeSlug = resolveActiveSlug(data.categories, pathname);
  const navSyncKey = `${pathname}|${data.categories.map((c) => c.id).join(",")}`;
  const [open, setOpen] = useState(false);
  const [activeSlug, setActiveSlug] = useState(routeSlug);
  const [syncedNavKey, setSyncedNavKey] = useState(navSyncKey);
  const [panelTop, setPanelTop] = useState(112);
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  if (syncedNavKey !== navSyncKey) {
    setSyncedNavKey(navSyncKey);
    setActiveSlug(routeSlug);
    setOpen(false);
  }

  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;

    const syncTop = () => {
      const header = rootRef.current?.closest("header");
      const bottom = header?.getBoundingClientRect().bottom;
      setPanelTop(bottom && bottom > 0 ? Math.round(bottom) : 112);
    };
    syncTop();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const isPointerInsideMenu = (x: number, y: number) => {
      const trigger = rootRef.current?.getBoundingClientRect();
      const card = cardRef.current?.getBoundingClientRect();
      if (trigger && pointInRect(x, y, trigger)) return true;
      if (card && pointInRect(x, y, card)) return true;
      // Vertical path from All Courses → card (card is not full viewport width).
      if (card && x >= card.left && x <= card.right && y >= panelTop && y <= card.top) {
        return true;
      }
      if (
        trigger &&
        card &&
        x >= trigger.left &&
        x <= trigger.right &&
        y >= trigger.bottom &&
        y <= card.top
      ) {
        return true;
      }
      return false;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!isPointerInsideMenu(event.clientX, event.clientY)) {
        setOpen(false);
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!isPointerInsideMenu(event.clientX, event.clientY)) {
        setOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", syncTop);
    // pointermove catches “1px outside the white card” even when DOM leave events are messy.
    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerdown", onPointerDown, true);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", syncTop);
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerdown", onPointerDown, true);
    };
  }, [open, panelTop]);

  const activeCategory =
    data.categories.find((category) => category.slug === activeSlug) ?? data.categories[0];

  if (!activeCategory) return null;

  const panelMaxHeight = `min(calc(100dvh - ${panelTop + 12}px), 520px)`;

  return (
    <div
      ref={rootRef}
      className="relative hidden lg:block"
      onMouseEnter={() => setOpen(true)}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex h-10 cursor-pointer items-center gap-2.5 rounded-full border bg-white px-4 font-heading text-sm font-bold shadow-[0_2px_10px_rgba(15,23,42,0.06)] transition duration-200 sm:h-11 sm:gap-3 sm:px-5 sm:text-[15px] ${
          open
            ? "border-primary-700/35 text-primary-700 shadow-[0_6px_18px_rgba(29,89,171,0.16)] ring-2 ring-primary-700/15"
            : "border-black/10 text-primary-700 hover:border-primary-700/30 hover:shadow-[0_6px_16px_rgba(29,89,171,0.12)] hover:ring-2 hover:ring-primary-700/10"
        }`}
      >
        <Menu className="size-4.5 shrink-0 text-primary-700" strokeWidth={2.25} />
        <span className="whitespace-nowrap">All Courses</span>
        <ChevronDown
          className={`size-4 shrink-0 text-primary-700 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          strokeWidth={2.4}
        />
      </button>

      {open ? (
        <>
          <div
            aria-hidden
            className="fixed inset-x-0 bottom-0 z-40 bg-slate-900/15"
            style={{ top: panelTop }}
            onClick={close}
          />

          <div
            id={panelId}
            role="dialog"
            aria-label="All courses"
            className="pointer-events-none fixed inset-x-0 z-50"
            style={{ top: panelTop }}
          >
            <div className="container pointer-events-none pt-2 pb-3 sm:pb-4">
              {/* Hit target = white card only (not full container / viewport width). */}
              <div
                ref={cardRef}
                data-courses-mega-card={panelId}
                className="pointer-events-auto flex flex-col overflow-hidden rounded-2xl border border-black/6 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.14)]"
                style={{ maxHeight: panelMaxHeight }}
                onMouseEnter={() => setOpen(true)}
              >
                <div
                  className="grid min-h-0 flex-1 grid-cols-[minmax(160px,210px)_1fr] overflow-hidden xl:grid-cols-[minmax(220px,280px)_1fr]"
                  style={{ maxHeight: panelMaxHeight }}
                >
                  <aside className="min-h-0 overflow-y-auto overscroll-contain border-r border-black/6 bg-[#F8FAFC] p-2.5 xl:p-4">
                    <p className="px-2 text-[11px] font-bold tracking-[0.14em] text-slate-400 uppercase">
                      Course Categories
                    </p>

                    <ul className="mt-2 flex flex-col gap-0.5 xl:mt-3">
                      {data.categories.map((category) => {
                        const isActive = category.slug === activeCategory.slug;
                        const Icon = CATEGORY_ICONS[category.slug] ?? Layers;

                        return (
                          <li key={category.id}>
                            <button
                              type="button"
                              onMouseEnter={() => setActiveSlug(category.slug)}
                              onFocus={() => setActiveSlug(category.slug)}
                              onClick={() => setActiveSlug(category.slug)}
                              className={`flex w-full cursor-pointer items-center gap-2 rounded-xl border-l-[3px] px-2 py-2 text-left transition xl:gap-3 xl:px-3 xl:py-2.5 ${
                                isActive
                                  ? "border-secondary-700 bg-white text-primary-700 shadow-[0_4px_14px_rgba(29,89,171,0.12)] ring-1 ring-primary-700/10"
                                  : "border-transparent text-slate-700 hover:bg-white/80 hover:text-primary-700"
                              }`}
                            >
                              <span
                                className={`inline-flex size-8 shrink-0 items-center justify-center rounded-lg xl:size-9 ${
                                  isActive
                                    ? "bg-primary-700 text-white"
                                    : "bg-white text-primary-700 ring-1 ring-black/6"
                                }`}
                              >
                                <Icon className="size-4" strokeWidth={2.2} />
                              </span>

                              <span className="min-w-0 flex-1 truncate text-[13px] font-semibold xl:text-sm">
                                {category.label}
                              </span>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                                    isActive
                                      ? "bg-secondary-50 text-secondary-700 border border-secondary-200/80"
                                      : "bg-slate-100 text-slate-600"
                                  }`}
                                >
                                  {category.courses?.length ?? category.courseCount ?? 0}
                                </span>
                                <ChevronRight
                                  className={`size-4 shrink-0 ${
                                    isActive ? "text-secondary-700" : "text-slate-300"
                                  }`}
                                  strokeWidth={2.2}
                                />
                              </div>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </aside>

                  <div className="flex min-h-0 min-w-0 flex-col overflow-hidden">
                    <div className="flex shrink-0 items-start justify-between gap-2 border-b border-black/5 px-3 py-2.5 xl:gap-4 xl:px-6 xl:py-4">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase xl:text-xs">
                          Explore courses
                        </p>
                        <h3 className="mt-0.5 font-heading text-lg font-bold text-primary-700 xl:mt-1 xl:text-2xl">
                          {activeCategory.label}
                        </h3>
                        <p className="mt-1 line-clamp-2 max-w-xl text-[12px] leading-relaxed text-slate-500 xl:mt-1.5 xl:text-sm">
                          {activeCategory.description}
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-1.5 xl:gap-2">
                        <Link
                          href={activeCategory.href}
                          onClick={close}
                          className="inline-flex items-center gap-1 text-[12px] font-semibold text-secondary-700 transition hover:brightness-110 xl:text-sm"
                        >
                          Category overview
                          <ArrowRight className="size-3.5" strokeWidth={2.4} />
                        </Link>
                      </div>
                    </div>

                    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-2.5 xl:px-6 xl:py-4">
                      {activeCategory.courses.length === 0 ? (
                        <p className="text-sm text-slate-500">
                          Courses for this category are coming soon.
                        </p>
                      ) : (
                        <ul className="grid grid-cols-1 gap-2 xl:grid-cols-2 xl:gap-3">
                          {activeCategory.courses.map((course) => {
                            const Icon = CATEGORY_ICONS[activeCategory.slug] ?? Layers;

                            return (
                              <li key={course.id}>
                                <Link
                                  href={course.href}
                                  onClick={close}
                                  className="group flex h-full items-start gap-2.5 rounded-xl border border-black/6 bg-white p-2.5 transition hover:border-primary-700/25 hover:bg-primary-700/3 hover:shadow-[0_8px_20px_rgba(29,89,171,0.08)] xl:gap-3 xl:p-3.5"
                                >
                                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-700/10 text-primary-700 transition group-hover:bg-primary-700 group-hover:text-white xl:size-10">
                                    <Icon className="size-4 xl:size-4.5" strokeWidth={2.2} />
                                  </span>
                                  <span className="min-w-0">
                                    <span className="block text-[13px] font-bold leading-snug text-slate-900 transition group-hover:text-primary-700 xl:text-sm">
                                      {course.title}
                                    </span>
                                    <span className="mt-0.5 block text-[11px] text-slate-500 xl:text-xs">
                                      {cleanDurationText(course.duration) || course.duration}
                                    </span>
                                  </span>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>

                    <div className="mt-auto flex shrink-0 flex-wrap items-center justify-between gap-2 bg-primary-700 px-3 py-2.5 xl:gap-4 xl:px-6 xl:py-4">
                      <p className="text-[12px] font-medium text-white/90 xl:text-sm">
                        Not sure which certification fits your goal?
                      </p>
                      <HashScrollLink
                        href="/contact-us"
                        onClick={close}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-secondary-700 px-3.5 py-1.5 text-[12px] font-bold text-white transition hover:brightness-110 xl:px-4 xl:py-2 xl:text-sm"
                      >
                        Get course guidance
                        <ArrowRight className="size-3.5" strokeWidth={2.4} />
                      </HashScrollLink>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
