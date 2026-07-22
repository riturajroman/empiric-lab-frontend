"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import type { CountryDialCode } from "@/lib/countryDialCodes";

export default function CountryCodeSelect({
  countries,
  selectedCode,
  loading,
  onSelect,
}: {
  countries: CountryDialCode[];
  selectedCode: string;
  loading: boolean;
  onSelect: (code: string) => void;
}) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const active =
    countries.find((c) => c.code === selectedCode) ?? countries[0] ?? null;

  const filtered = query.trim()
    ? countries.filter((c) => {
        const q = query.trim().toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          c.dialCode.toLowerCase().includes(q) ||
          c.code.toLowerCase().includes(q)
        );
      })
    : countries;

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
    if (open) {
      const frame = requestAnimationFrame(() => searchRef.current?.focus());
      return () => cancelAnimationFrame(frame);
    }
  }, [open]);

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        disabled={!active}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-[#F8FAFC] px-2 text-sm font-semibold text-[#121826] transition hover:bg-[#F1F5F9] disabled:cursor-wait disabled:opacity-70"
      >
        {active ? (
          <>
            <CountryFlag code={active.code} name={active.name} />
            <span>{active.dialCode}</span>
          </>
        ) : (
          <span>{loading ? "…" : "+91"}</span>
        )}
        <ChevronDown
          className={`size-3.5 text-[#6C727F] transition ${open ? "rotate-180" : ""}`}
          strokeWidth={2}
        />
      </button>

      {open && (
        <div
          id={listId}
          role="listbox"
          aria-label="Country dialing code"
          className="absolute top-[calc(100%+6px)] left-0 z-50 w-[min(18.5rem,calc(100vw-3rem))] overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-[0_12px_40px_rgba(15,23,42,0.16)]"
        >
          <div className="border-b border-[#EEF2F7] p-2">
            <label className="relative block">
              <span className="sr-only">Search countries</span>
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-[#94A3B8]"
                strokeWidth={2}
              />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search country or code"
                className="h-9 w-full rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] pr-3 pl-8 text-sm text-[#121826] outline-none placeholder:text-[#94A3B8] focus:border-primary-700"
              />
            </label>
          </div>

          <ul className="max-h-56 overflow-y-auto py-1">
            {filtered.length === 0 && (
              <li className="px-3 py-3 text-sm text-[#64748B]">No countries found</li>
            )}
            {filtered.map((country) => {
              const selected = country.code === selectedCode;
              return (
                <li key={country.code}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      onSelect(country.code);
                      setOpen(false);
                      setQuery("");
                    }}
                    className={`flex w-full cursor-pointer items-center gap-2.5 px-3 py-2.5 text-left text-sm transition hover:bg-[#F1F5F9] ${
                      selected
                        ? "bg-[#EEF5FF] font-semibold text-primary-700"
                        : "text-[#0F172A]"
                    }`}
                  >
                    <CountryFlag code={country.code} name={country.name} />
                    <span className="min-w-0 flex-1 truncate font-medium">
                      {country.name}
                    </span>
                    <span className="shrink-0 tabular-nums text-[#475569]">
                      {country.dialCode}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

function CountryFlag({ code, name }: { code: string; name: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- remote flag CDN; sizes are tiny
    <img
      src={`https://flagcdn.com/w40/${code.toLowerCase()}.png`}
      alt=""
      width={20}
      height={14}
      loading="lazy"
      decoding="async"
      title={name}
      className="h-3.5 w-5 shrink-0 rounded-xs object-cover shadow-[0_0_0_1px_rgba(15,23,42,0.08)]"
    />
  );
}
