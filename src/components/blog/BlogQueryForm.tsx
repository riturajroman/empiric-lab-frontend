"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Mail, Phone, Search } from "lucide-react";
import type { BlogLeadSectionData } from "@/types/blog";

type CountryDialCode = {
  name: string;
  code: string;
  dialCode: string;
};

const COUNTRIES_API = "https://countriesnow.space/api/v0.1/countries/codes";

/** Fallback so the dropdown always works if the API is slow/blocked. */
const FALLBACK_COUNTRIES: CountryDialCode[] = [
  { name: "India", code: "IN", dialCode: "+91" },
  { name: "United States", code: "US", dialCode: "+1" },
  { name: "United Kingdom", code: "GB", dialCode: "+44" },
  { name: "United Arab Emirates", code: "AE", dialCode: "+971" },
  { name: "Singapore", code: "SG", dialCode: "+65" },
  { name: "Australia", code: "AU", dialCode: "+61" },
  { name: "Canada", code: "CA", dialCode: "+1" },
  { name: "Germany", code: "DE", dialCode: "+49" },
  { name: "France", code: "FR", dialCode: "+33" },
  { name: "Netherlands", code: "NL", dialCode: "+31" },
  { name: "Saudi Arabia", code: "SA", dialCode: "+966" },
  { name: "Qatar", code: "QA", dialCode: "+974" },
  { name: "South Africa", code: "ZA", dialCode: "+27" },
  { name: "Japan", code: "JP", dialCode: "+81" },
  { name: "South Korea", code: "KR", dialCode: "+82" },
  { name: "China", code: "CN", dialCode: "+86" },
  { name: "Brazil", code: "BR", dialCode: "+55" },
  { name: "Mexico", code: "MX", dialCode: "+52" },
  { name: "Nigeria", code: "NG", dialCode: "+234" },
  { name: "Philippines", code: "PH", dialCode: "+63" },
].sort((a, b) => a.name.localeCompare(b.name));

export default function BlogQueryForm({ data }: { data: BlogLeadSectionData["form"] }) {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    course: "",
    message: "",
  });
  const [countries, setCountries] = useState<CountryDialCode[]>(FALLBACK_COUNTRIES);
  const [selectedCountry, setSelectedCountry] = useState("IN");
  const [loadingCountries, setLoadingCountries] = useState(true);

  const activeCountry =
    countries.find((c) => c.code === selectedCountry) ?? countries[0] ?? null;
  const countryCode = activeCountry?.dialCode ?? "+91";

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  useEffect(() => {
    let cancelled = false;

    async function loadCountries() {
      try {
        const res = await fetch(COUNTRIES_API);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as {
          error?: boolean;
          data?: { name: string; code: string; dial_code: string }[];
        };

        if (json.error || !json.data?.length) throw new Error("Invalid country payload");

        const mapped = json.data
          .map((item) => ({
            name: item.name.trim(),
            code: item.code.trim().toUpperCase(),
            dialCode: normalizeDialCode(item.dial_code),
          }))
          .filter((item) => item.dialCode && item.code)
          .sort((a, b) => a.name.localeCompare(b.name));

        if (cancelled || !mapped.length) return;
        setCountries(mapped);

        const india = mapped.find((c) => c.code === "IN");
        if (india) setSelectedCountry(india.code);
        else if (mapped[0]) setSelectedCountry(mapped[0].code);
      } catch {
        // Keep FALLBACK_COUNTRIES — dropdown stays usable
      } finally {
        if (!cancelled) setLoadingCountries(false);
      }
    }

    void loadCountries();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="w-full rounded-3xl bg-white p-5 shadow-[0_20px_50px_rgba(0,0,0,0.28)] sm:p-6 lg:p-7">
      <h3 className="font-heading text-[22px] font-bold tracking-tight text-black sm:text-2xl">
        {data.title}
      </h3>

      <form
        className="mt-6 flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
        }}
      >
        <div className="grid grid-cols-2 gap-3.5">
          <FloatingField label={data.firstNameLabel} required>
            <input
              type="text"
              value={form.firstName}
              onChange={(e) => update("firstName", e.target.value)}
              placeholder="John"
              className={inputClass}
            />
          </FloatingField>
          <FloatingField label={data.lastNameLabel} required>
            <input
              type="text"
              value={form.lastName}
              onChange={(e) => update("lastName", e.target.value)}
              placeholder="Doe"
              className={inputClass}
            />
          </FloatingField>
        </div>

        <FloatingField label={data.emailLabel} required>
          <div className="relative flex items-center">
            <input
              type="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              placeholder="john.doe@company.com"
              className={`${inputClass} pr-10`}
            />
            <Mail
              className="pointer-events-none absolute top-1/2 right-3 size-4.5 -translate-y-1/2 text-[#6C727F]"
              strokeWidth={1.8}
            />
          </div>
        </FloatingField>

        <div className="relative block">
          <span className="absolute -top-2 left-3 z-20 inline-flex gap-0.5 bg-white px-1.5 text-xs font-semibold text-[#121826]">
            {data.phoneLabel}
            <span className="text-red-500">*</span>
          </span>
          <div className="flex h-11.5 items-center gap-2 rounded-lg border border-[#D2D5DA] bg-white px-2.5 shadow-[0_2px_2px_rgba(0,0,0,0.05)] focus-within:border-primary-700 sm:gap-2.5 sm:px-3">
            <input type="hidden" name="countryCode" value={countryCode} />

            <CountryCodeSelect
              countries={countries}
              selectedCode={selectedCountry}
              loading={loadingCountries}
              onSelect={setSelectedCountry}
            />

            <span className="h-5 w-px shrink-0 bg-[#D2D5DA]" aria-hidden />

            <input
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              value={form.phone}
              onChange={(e) => update("phone", e.target.value)}
              placeholder="Phone Number"
              className="min-w-0 flex-1 bg-transparent py-2 text-sm text-[#121826] outline-none placeholder:text-[#6C727F]"
            />
            <Phone className="mr-1 size-4.5 shrink-0 text-[#6C727F]" strokeWidth={1.8} />
          </div>
        </div>

        <FloatingField label={data.courseLabel} required>
          <div className="relative">
            <select
              value={form.course}
              onChange={(e) => update("course", e.target.value)}
              className={`${inputClass} cursor-pointer appearance-none pr-10 ${
                form.course ? "text-[#121826]" : "text-[#6C727F]"
              }`}
            >
              <option value="">Select Option</option>
              {data.courseOptions.map((option) => (
                <option key={option.id} value={option.id} className="text-[#121826]">
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3 size-4.5 -translate-y-1/2 text-[#6C727F]"
              strokeWidth={2}
            />
          </div>
        </FloatingField>

        <FloatingField label={data.messageLabel} required>
          <input
            type="text"
            value={form.message}
            onChange={(e) => update("message", e.target.value)}
            placeholder="Your message"
            className={inputClass}
          />
        </FloatingField>

        <button
          type="submit"
          className="brand-gradient mt-1 inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-xl text-base font-bold text-white shadow-[0_6px_18px_rgba(253,51,31,0.28)] transition hover:brightness-105 sm:h-12.5"
        >
          {data.submitLabel}
        </button>
      </form>
    </div>
  );
}

function CountryCodeSelect({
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
                      selected ? "bg-[#EEF5FF] font-semibold text-primary-700" : "text-[#0F172A]"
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

function FloatingField({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="relative block">
      <span className="absolute -top-2 left-3 z-10 inline-flex gap-0.5 bg-white px-1.5 text-xs font-semibold text-[#121826]">
        {label}
        {required ? <span className="text-red-500">*</span> : null}
      </span>
      {children}
    </label>
  );
}

function normalizeDialCode(raw: string) {
  const cleaned = raw.replace(/\s+/g, "").trim();
  if (!cleaned) return "";
  return cleaned.startsWith("+") ? cleaned : `+${cleaned}`;
}

const inputClass =
  "h-11.5 w-full rounded-lg border border-[#D2D5DA] bg-white px-3.5 text-sm text-[#121826] shadow-[0_2px_2px_rgba(0,0,0,0.05)] outline-none placeholder:text-[#6C727F] transition focus:border-primary-700";
