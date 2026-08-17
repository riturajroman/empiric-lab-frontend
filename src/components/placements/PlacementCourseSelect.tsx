"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import type { PlacementCourseOption } from "@/types/placements";

const OTHER_ID = "__other__";
const OTHER_OPTION: PlacementCourseOption = { id: OTHER_ID, title: "Other", category: "" };

export default function PlacementCourseSelect({
  courses,
  value,
  onChange,
  disabled,
}: {
  courses: PlacementCourseOption[];
  value: string;
  onChange: (title: string, courseId?: string) => void;
  disabled?: boolean;
}) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const activeRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const options = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? courses.filter(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            c.category.toLowerCase().includes(q),
        )
      : courses;
    const otherVisible = !q || OTHER_OPTION.title.toLowerCase().includes(q);
    return otherVisible ? [...filtered, OTHER_OPTION] : filtered;
  }, [courses, query]);

  const groups = useMemo(() => {
    const map = new Map<string, PlacementCourseOption[]>();
    for (const option of options) {
      const key = option.id === OTHER_ID ? "Other" : option.category || "Courses";
      const list = map.get(key);
      if (list) list.push(option);
      else map.set(key, [option]);
    }
    return [...map.entries()];
  }, [options]);

  const selected =
    value === OTHER_OPTION.title
      ? OTHER_OPTION
      : courses.find((c) => c.title === value) ?? null;

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        setQuery("");
      }
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => searchRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (open) activeRef.current?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  function select(option: PlacementCourseOption) {
    onChange(option.title, option.id === OTHER_ID ? undefined : option.id);
    setOpen(false);
    setQuery("");
  }

  function onSearchKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, Math.max(options.length - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const option = options[activeIndex];
      if (option) select(option);
    }
  }

  let flatIndex = -1;

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-md border border-[#D2D5DA] bg-white px-3.5 text-left font-mono text-sm text-[#121826] outline-none transition hover:border-[#B8BFC9] focus:border-[#00438E] disabled:cursor-not-allowed disabled:opacity-70"
      >
        <span className={selected ? "min-w-0 truncate" : "text-[#9AA3B2]"}>
          {selected ? selected.title : "Select a course"}
        </span>
        <ChevronDown
          className={`size-4 shrink-0 text-[#6C727F] transition ${open ? "rotate-180" : ""}`}
          strokeWidth={2}
        />
      </button>

      {open ? (
        <div
          id={listId}
          className="absolute top-[calc(100%+6px)] right-0 left-0 z-50 overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-[0_16px_40px_rgba(15,23,42,0.16)]"
        >
          <div className="border-b border-[#EEF2F7] p-2">
            <label className="relative block">
              <span className="sr-only">Search courses</span>
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-[#94A3B8]"
                strokeWidth={2}
              />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onSearchKeyDown}
                placeholder={`Search ${courses.length} courses`}
                className="h-9 w-full rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] pr-3 pl-8 text-sm text-[#121826] outline-none placeholder:text-[#94A3B8] focus:border-[#00438E]"
              />
            </label>
          </div>

          <div role="listbox" aria-label="Courses" className="max-h-72 overflow-y-auto py-1">
            {options.length === 0 ? (
              <p className="px-3 py-3 text-sm text-[#64748B]">No matching courses</p>
            ) : (
              groups.map(([group, items]) => (
                <div key={group}>
                  <p className="sticky top-0 z-10 bg-[#F8FAFC] px-3 py-1.5 text-[10px] font-bold tracking-[0.12em] text-[#64748B] uppercase">
                    {group}
                  </p>
                  {items.map((option) => {
                    flatIndex += 1;
                    const index = flatIndex;
                    const isActive = index === activeIndex;
                    const isSelected = selected?.id === option.id;
                    return (
                      <button
                        key={option.id}
                        ref={isActive ? activeRef : undefined}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onMouseEnter={() => setActiveIndex(index)}
                        onClick={() => select(option)}
                        className={`flex w-full cursor-pointer items-start gap-2 px-3 py-2 text-left text-sm transition ${
                          isActive ? "bg-[#EEF5FF]" : "bg-white"
                        }`}
                      >
                        <Check
                          className={`mt-0.5 size-3.5 shrink-0 ${isSelected ? "text-[#00438E]" : "text-transparent"}`}
                          strokeWidth={2.5}
                        />
                        <span className="min-w-0">
                          <span className="block leading-5 font-medium text-[#0B1B33]">{option.title}</span>
                          {option.category && option.id !== OTHER_ID ? (
                            <span className="mt-0.5 block text-xs text-[#64748B]">{option.category}</span>
                          ) : null}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
