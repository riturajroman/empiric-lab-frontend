"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown, Mail, Phone } from "lucide-react";
import CountryCodeSelect from "@/components/forms/CountryCodeSelect";
import { useCountryDialCodes } from "@/hooks/useCountryDialCodes";
import { useTurnstile } from "@/hooks/useTurnstile";
import { ApiRequestError } from "@/lib/api";
import { submitLead } from "@/lib/leads";
import type { BlogLeadSectionData } from "@/types/blog";

export default function BlogQueryForm({ data }: { data: BlogLeadSectionData["form"] }) {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    course: "",
    message: "",
  });
  const {
    countries,
    selectedCountry,
    setSelectedCountry,
    loading,
    dialCode,
  } = useCountryDialCodes();
  const pathname = usePathname();
  const turnstile = useTurnstile();
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;
    setStatus("submitting");
    setStatusMessage("");
    try {
      const turnstileToken = await turnstile.execute();
      await submitLead({
        source: "BLOG_QUERY",
        name: `${form.firstName} ${form.lastName}`.trim() || undefined,
        email: form.email || undefined,
        phone: form.phone ? `${dialCode}${form.phone}` : undefined,
        message: form.message || undefined,
        payload: {
          firstName: form.firstName,
          lastName: form.lastName,
          countryCode: dialCode,
          course: form.course,
          page: pathname,
        },
        turnstileToken,
      });
      setStatus("success");
      setStatusMessage("Thanks! We'll be in touch shortly.");
      setForm({ firstName: "", lastName: "", email: "", phone: "", course: "", message: "" });
    } catch (err) {
      setStatus("error");
      setStatusMessage(err instanceof ApiRequestError ? err.message : "Something went wrong. Please try again.");
    } finally {
      turnstile.reset();
    }
  }

  return (
    <div className="w-full rounded-3xl bg-white p-5 shadow-[0_20px_50px_rgba(0,0,0,0.28)] sm:p-6 lg:p-7">
      <h3 className="font-heading text-[22px] font-bold tracking-tight text-black sm:text-2xl">
        {data.title}
      </h3>

      <form className="mt-6 flex flex-col gap-5" onSubmit={handleSubmit}>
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
            <input type="hidden" name="countryCode" value={dialCode} />

            <CountryCodeSelect
              countries={countries}
              selectedCode={selectedCountry}
              loading={loading}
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
          disabled={status === "submitting"}
          className="brand-gradient mt-1 inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-xl text-base font-bold text-white shadow-[0_6px_18px_rgba(253,51,31,0.28)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70 sm:h-12.5"
        >
          {status === "submitting" ? "Submitting…" : data.submitLabel}
        </button>
        {statusMessage ? (
          <p className={`text-xs ${status === "error" ? "text-red-600" : "text-green-700"}`}>
            {statusMessage}
          </p>
        ) : null}
        {turnstile.node}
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

const inputClass =
  "h-11.5 w-full rounded-lg border border-[#D2D5DA] bg-white px-3.5 text-sm text-[#121826] shadow-[0_2px_2px_rgba(0,0,0,0.05)] outline-none placeholder:text-[#6C727F] transition focus:border-primary-700";
