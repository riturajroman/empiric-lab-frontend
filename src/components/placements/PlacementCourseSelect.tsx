"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";

export const PLACEMENT_ROLES = [
  "Scrum Master",
  "Product Owner",
  "DevOps Engineer",
  "Senior Scrum Master",
  "Release Train Engineer (RTE)",
  "Product Manager",
  "Technical Product Manager",
  "Agile Program Manager",
  "Agile Coach",
  "Enterprise Agile Coach",
  "Agile Transformation Consultant",
  "AI Practitioner",
  "AI Leadership",
] as const;

export default function PlacementCourseSelect({
  value,
  onChange,
  disabled,
}: {
  courses?: unknown[];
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
    return q
      ? PLACEMENT_ROLES.filter((role) => role.toLowerCase().includes(q))
      : [...PLACEMENT_ROLES];
  }, [query]);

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
    if (open) activeRef.current?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  function select(role: string) {
    onChange(role);
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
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

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        disabled={disabled}
        onClick={() => {
          setOpen((prev) => !prev);
          setActiveIndex(0);
        }}
        className="flex h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-md border border-[#D2D5DA] bg-white px-3.5 text-left font-mono text-sm text-[#121826] outline-none transition hover:border-[#B8BFC9] focus:border-[#00438E] disabled:cursor-not-allowed disabled:opacity-70"
      >
        <span
          className={
            value
              ? "min-w-0 truncate font-sans text-sm font-medium text-[#0B1B33]"
              : "font-mono text-sm text-[#9AA3B2]"
          }
        >
          {value || "Select a role"}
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
              <span className="sr-only">Search roles</span>
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-[#94A3B8]"
                strokeWidth={2}
              />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={onSearchKeyDown}
                placeholder="Search roles…"
                className="h-9 w-full rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] pr-3 pl-8 font-sans text-sm text-[#121826] outline-none placeholder:text-[#94A3B8] focus:border-[#00438E]"
              />
            </label>
          </div>

          <div
            role="listbox"
            aria-label="Roles"
            className="max-h-72 overflow-y-auto py-1"
          >
            {options.length === 0 ? (
              <p className="px-3 py-3 font-sans text-sm text-[#64748B]">
                No matching roles
              </p>
            ) : (
              options.map((role, index) => {
                const isActive = index === activeIndex;
                const isSelected = value === role;
                return (
                  <button
                    key={role}
                    ref={isActive ? activeRef : undefined}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => select(role)}
                    className={`flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2.5 text-left font-sans text-sm transition ${
                      isActive ? "bg-[#EEF5FF]" : "bg-white"
                    }`}
                  >
                    <Check
                      className={`size-4 shrink-0 ${isSelected ? "text-[#00438E]" : "text-transparent"}`}
                      strokeWidth={2.5}
                    />
                    <span
                      className={`block font-medium ${
                        isSelected
                          ? "font-semibold text-[#00438E]"
                          : "text-[#0B1B33]"
                      }`}
                    >
                      {role}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
