"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import HeaderContactLink from "@/components/home/HeaderContactLink";
import type { MobileNavProps } from "@/types/home";

export default function MobileNav({
  navItems,
  coursesMegaMenu,
}: MobileNavProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const panelId = useId();

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    setExpanded(null);
    setExpandedCategory(null);
  };

  const toggleSection = (id: string) => {
    setExpanded((prev) => (prev === id ? null : id));
  };

  const toggleCategory = (id: string) => {
    setExpandedCategory((prev) => (prev === id ? null : id));
  };

  const coursesOpen = expanded === "courses";

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((prev) => !prev)}
        className={`relative z-60 flex size-11 cursor-pointer items-center justify-center rounded-2xl border transition duration-300 ${
          open
            ? "border-secondary-700/20 bg-secondary-700 text-white shadow-[0_8px_20px_rgba(234,78,26,0.28)]"
            : "border-black/8 bg-white text-slate-900 shadow-[0_2px_10px_rgba(15,23,42,0.06)] hover:border-black/12 hover:bg-slate-50"
        }`}
      >
        <span className="relative block h-3.5 w-5" aria-hidden>
          <span
            className={`absolute left-0 h-0.5 w-5 rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              open ? "top-1.5 rotate-45" : "top-0"
            }`}
          />
          <span
            className={`absolute top-1.5 left-0 h-0.5 rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              open ? "w-5 opacity-0" : "w-3.5 opacity-100"
            }`}
          />
          <span
            className={`absolute left-0 h-0.5 rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              open ? "top-1.5 w-5 -rotate-45" : "top-3 w-5"
            }`}
          />
        </span>
      </button>

      <div
        aria-hidden
        onClick={close}
        className={`fixed inset-0 z-40 bg-slate-950/35 backdrop-blur-[2px] transition-opacity duration-300 ${
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <div
        id={panelId}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className={`absolute top-full right-0 left-0 z-50 origin-top px-4 pt-3 pb-5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-6 ${
          open
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-2 opacity-0"
        }`}
      >
        <div className="overflow-hidden rounded-3xl border border-black/6 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.16)]">
          <div className="h-1 w-full bg-linear-to-r from-[#FB820B] to-[#FD331F]" />

          <div className="max-h-[min(70vh,560px)] overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
            <nav className="flex flex-col gap-1">
              {/* All Courses on top */}
              <div className="rounded-2xl">
                <button
                  type="button"
                  aria-expanded={coursesOpen}
                  onClick={() => toggleSection("courses")}
                  className="flex w-full cursor-pointer items-center justify-between rounded-2xl px-4 py-3.5 text-left font-medium text-slate-900 transition hover:bg-secondary-700/8 hover:text-secondary-700"
                >
                  All Courses
                  <ChevronDown
                    className={`size-4 text-slate-500 transition-transform duration-300 ${
                      coursesOpen ? "rotate-180 text-secondary-700" : ""
                    }`}
                    strokeWidth={2.2}
                  />
                </button>

                <div
                  className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    coursesOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="flex flex-col gap-0.5 pb-2 pl-1">
                      {coursesMegaMenu.categories.map((category) => {
                        const categoryOpen = expandedCategory === category.id;

                        return (
                          <div key={category.id}>
                            <button
                              type="button"
                              aria-expanded={categoryOpen}
                              onClick={() => toggleCategory(category.id)}
                              className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-slate-700 transition hover:bg-primary-700/6 hover:text-primary-700"
                            >
                              <span className="min-w-0 flex-1 truncate">
                                {category.label}
                              </span>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold tabular-nums text-slate-600">
                                  {category.courses?.length ?? category.courseCount ?? 0}
                                </span>
                                <ChevronDown
                                  className={`size-3.5 shrink-0 text-slate-400 transition-transform duration-300 ${
                                    categoryOpen ? "rotate-180 text-primary-700" : ""
                                  }`}
                                  strokeWidth={2.2}
                                />
                              </div>
                            </button>

                            <div
                              className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                categoryOpen
                                  ? "grid-rows-[1fr]"
                                  : "grid-rows-[0fr]"
                              }`}
                            >
                              <div className="overflow-hidden">
                                <div className="flex flex-col gap-0.5 pb-2 pl-3">
                                  <Link
                                    href={category.href}
                                    onClick={close}
                                    className="rounded-lg px-3 py-2 text-xs font-semibold text-secondary-700 transition hover:bg-secondary-700/8"
                                  >
                                    View {category.label} overview
                                  </Link>
                                  {category.courses.map((course) => (
                                    <Link
                                      key={course.id}
                                      href={course.href}
                                      onClick={close}
                                      className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-primary-700/6 hover:text-primary-700"
                                    >
                                      {course.title}
                                    </Link>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Exact ordered items: Home -> Company -> Corporate Training -> Consulting -> Knowledge Center -> Resources */}
              {navItems.map((item) => {
                if (item.type === "link") {
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={close}
                      className={`rounded-2xl px-4 py-3.5 font-medium transition ${
                        active
                          ? "bg-secondary-700/10 text-secondary-700"
                          : "text-slate-900 hover:bg-secondary-700/8 hover:text-secondary-700"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                }

                const isOpen = expanded === item.id;
                return (
                  <div key={item.id} className="rounded-2xl">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggleSection(item.id)}
                      className="flex w-full cursor-pointer items-center justify-between rounded-2xl px-4 py-3.5 text-left font-medium text-slate-900 transition hover:bg-secondary-700/8 hover:text-secondary-700"
                    >
                      {item.label}
                      <ChevronDown
                        className={`size-4 text-slate-500 transition-transform duration-300 ${
                          isOpen ? "rotate-180 text-secondary-700" : ""
                        }`}
                        strokeWidth={2.2}
                      />
                    </button>

                    <div
                      className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="flex flex-col gap-0.5 pb-2 pl-2">
                          {item.items.map((subItem) => {
                            if (subItem.items && subItem.items.length > 0) {
                              const isSubOpen = expandedCategory === subItem.id;
                              return (
                                <div key={subItem.id} className="flex flex-col">
                                  <button
                                    type="button"
                                    onClick={() => toggleCategory(subItem.id)}
                                    className="flex w-full cursor-pointer items-center justify-between rounded-xl px-4 py-2.5 text-left text-sm font-semibold text-slate-700 transition hover:bg-primary-700/6 hover:text-primary-700"
                                  >
                                    <span>{subItem.label}</span>
                                    <ChevronDown
                                      className={`size-3.5 text-slate-400 transition-transform duration-300 ${
                                        isSubOpen ? "rotate-180 text-primary-700" : ""
                                      }`}
                                      strokeWidth={2.2}
                                    />
                                  </button>
                                  {isSubOpen && (
                                    <div className="flex flex-col gap-0.5 pl-3 py-1">
                                      {subItem.items.map((nested) => (
                                        <Link
                                          key={nested.id}
                                          href={nested.href}
                                          onClick={close}
                                          className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-secondary-700/8 hover:text-secondary-700"
                                        >
                                          {nested.label}
                                        </Link>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              );
                            }

                            return (
                              <Link
                                key={subItem.id}
                                href={subItem.href}
                                onClick={close}
                                className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-primary-700/6 hover:text-primary-700"
                              >
                                {subItem.label}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </nav>
          </div>

          <div className="border-t border-black/6 bg-slate-50/80 px-4 py-4 sm:px-5">
            <HeaderContactLink
              onClick={close}
              className="inline-flex w-full items-center justify-center rounded-full bg-secondary-700 px-8 py-3.5 font-heading text-base font-bold text-white shadow-[0_10px_24px_rgba(234,78,26,0.28)] transition hover:brightness-105"
            >
              Contact
            </HeaderContactLink>
          </div>
        </div>
      </div>
    </div>
  );
}
