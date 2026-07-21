"use client";

import { useEffect, useState } from "react";
import { ChevronDown, Mail, Phone } from "lucide-react";
import type { BlogLeadSectionData } from "@/types/blog";

type CountryDialCode = {
  name: string;
  code: string;
  dialCode: string;
};

const COUNTRIES_API = "https://countriesnow.space/api/v0.1/countries/codes";

export default function BlogQueryForm({ data }: { data: BlogLeadSectionData["form"] }) {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    course: "",
    message: "",
  });
  const [countries, setCountries] = useState<CountryDialCode[]>([]);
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

        if (cancelled) return;
        setCountries(mapped);

        const india = mapped.find((c) => c.code === "IN");
        if (india) setSelectedCountry(india.code);
        else if (mapped[0]) setSelectedCountry(mapped[0].code);
      } catch {
        if (!cancelled) setCountries([]);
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

        <FloatingField label={data.phoneLabel} required>
          <div className="flex h-11.5 items-center rounded-lg border border-[#D2D5DA] bg-white px-3 shadow-[0_2px_2px_rgba(0,0,0,0.05)] focus-within:border-primary-700 sm:px-3.5">
            <input type="hidden" name="countryCode" value={countryCode} />

            <label className="relative flex shrink-0 items-center gap-1">
              <span className="sr-only">Country code</span>
              <select
                value={selectedCountry}
                disabled={loadingCountries || countries.length === 0}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className="max-w-28 cursor-pointer appearance-none bg-transparent py-0 pr-5 text-sm font-medium text-[#121826] outline-none disabled:opacity-70"
              >
                {loadingCountries && <option value={selectedCountry}>…</option>}
                {!loadingCountries && countries.length === 0 && (
                  <option value="IN">IN +91</option>
                )}
                {countries.map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.code} {country.dialCode}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute top-1/2 right-0 size-3.5 -translate-y-1/2 text-[#6C727F]"
                strokeWidth={2}
              />
            </label>

            <span className="mx-2 h-5 w-px shrink-0 bg-[#D2D5DA]" aria-hidden />

            <input
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              value={form.phone}
              onChange={(e) => update("phone", e.target.value)}
              placeholder="(555) 000-0000"
              className="min-w-0 flex-1 bg-transparent text-sm text-[#121826] outline-none placeholder:text-[#6C727F]"
            />
            <Phone className="ml-2 size-4.5 shrink-0 text-[#6C727F]" strokeWidth={1.8} />
          </div>
        </FloatingField>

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
