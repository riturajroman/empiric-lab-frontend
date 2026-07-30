"use client";

import Link from "next/link";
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

export default function CoursesMegaMenu({ data }: { data: CoursesMegaMenuData }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [activeSlug, setActiveSlug] = useState(() => resolveActiveSlug(data.categories, pathname));
  const [panelTop, setPanelTop] = useState(112);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    setActiveSlug(resolveActiveSlug(data.categories, pathname));
    setOpen(false);
  }, [pathname, data.categories]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const syncTop = () => {
      const header = rootRef.current?.closest("header");
      const bottom = header?.getBoundingClientRect().bottom;
      setPanelTop(bottom && bottom > 0 ? Math.round(bottom) : 112);
    };
    syncTop();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (target && rootRef.current && !rootRef.current.contains(target)) {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", syncTop);
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", syncTop);
      document.removeEventListener("pointerdown", onPointerDown, true);
    };
  }, [open]);

  const clearCloseTimer = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const handleEnter = () => {
    clearCloseTimer();
    setOpen(true);
  };

  const handleLeave = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 160);
  };

  const close = () => setOpen(false);

  const activeCategory =
    data.categories.find((category) => category.slug === activeSlug) ?? data.categories[0];

  if (!activeCategory) return null;

  return (
    <div
      ref={rootRef}
      className="relative hidden lg:block"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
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
            className="fixed inset-0 z-40 bg-slate-900/20"
            onClick={close}
          />

          <div
            id={panelId}
            role="dialog"
            aria-label="All courses"
            className="fixed inset-x-0 z-50"
            style={{ top: panelTop }}
          >
            <div className="container pt-2 pb-4">
              <div className="max-h-[min(72vh,640px)] overflow-hidden rounded-2xl border border-black/6 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.14)]">
                <div className="grid h-full min-h-105 max-h-[min(72vh,640px)] grid-cols-[minmax(220px,280px)_1fr]">
                  <aside className="overflow-y-auto border-r border-black/6 bg-[#F8FAFC] p-4">
                    <p className="px-2 text-[11px] font-bold tracking-[0.14em] text-slate-400 uppercase">
                      Course Categories
                    </p>

                    <ul className="mt-3 flex flex-col gap-0.5">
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
                              className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border-l-[3px] px-3 py-2.5 text-left transition ${
                                isActive
                                  ? "border-secondary-700 bg-white text-primary-700 shadow-[0_4px_14px_rgba(29,89,171,0.12)] ring-1 ring-primary-700/10"
                                  : "border-transparent text-slate-700 hover:bg-white/80 hover:text-primary-700"
                              }`}
                            >
                              <span
                                className={`inline-flex size-9 shrink-0 items-center justify-center rounded-lg ${
                                  isActive
                                    ? "bg-primary-700 text-white"
                                    : "bg-white text-primary-700 ring-1 ring-black/6"
                                }`}
                              >
                                <Icon className="size-4" strokeWidth={2.2} />
                              </span>

                              <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                                {category.label}
                              </span>

                              <ChevronRight
                                className={`size-4 shrink-0 ${
                                  isActive ? "text-secondary-700" : "text-slate-300"
                                }`}
                                strokeWidth={2.2}
                              />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </aside>

                  <div className="flex min-h-0 min-w-0 flex-col">
                    <div className="flex shrink-0 items-start justify-between gap-4 border-b border-black/5 px-6 py-5">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                          Explore courses
                        </p>
                        <h3 className="mt-1 font-heading text-2xl font-bold text-primary-700">
                          {activeCategory.label}
                        </h3>
                        <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-500">
                          {activeCategory.description}
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-2">
                        <span className="rounded-full bg-primary-700/10 px-3 py-1 text-xs font-bold text-primary-700">
                          {activeCategory.courseCount}{" "}
                          {activeCategory.courseCount === 1 ? "course" : "courses"}
                        </span>
                        <Link
                          href={activeCategory.href}
                          onClick={close}
                          className="inline-flex items-center gap-1 text-sm font-semibold text-secondary-700 transition hover:brightness-110"
                        >
                          Category overview
                          <ArrowRight className="size-3.5" strokeWidth={2.4} />
                        </Link>
                      </div>
                    </div>

                    <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
                      {activeCategory.courses.length === 0 ? (
                        <p className="text-sm text-slate-500">
                          Courses for this category are coming soon.
                        </p>
                      ) : (
                        <ul className="grid grid-cols-2 gap-3">
                          {activeCategory.courses.map((course) => {
                            const Icon = CATEGORY_ICONS[activeCategory.slug] ?? Layers;

                            return (
                              <li key={course.id}>
                                <Link
                                  href={course.href}
                                  onClick={close}
                                  className="group flex h-full items-start gap-3 rounded-xl border border-black/6 bg-white p-3.5 transition hover:border-primary-700/25 hover:bg-primary-700/3 hover:shadow-[0_8px_20px_rgba(29,89,171,0.08)]"
                                >
                                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-700/10 text-primary-700 transition group-hover:bg-primary-700 group-hover:text-white">
                                    <Icon className="size-4.5" strokeWidth={2.2} />
                                  </span>
                                  <span className="min-w-0">
                                    <span className="block text-sm font-bold text-slate-900 transition group-hover:text-primary-700">
                                      {course.title}
                                    </span>
                                    <span className="mt-0.5 block text-xs text-slate-500">
                                      {course.duration}
                                    </span>
                                  </span>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>

                    <div className="mt-auto flex shrink-0 items-center justify-between gap-4 bg-primary-700 px-6 py-4">
                      <p className="text-sm font-medium text-white/90">
                        Not sure which certification fits your goal?
                      </p>
                      <Link
                        href="/contact-us"
                        onClick={close}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-secondary-700 px-4 py-2 text-sm font-bold text-white transition hover:brightness-110"
                      >
                        Get course guidance
                        <ArrowRight className="size-3.5" strokeWidth={2.4} />
                      </Link>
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
