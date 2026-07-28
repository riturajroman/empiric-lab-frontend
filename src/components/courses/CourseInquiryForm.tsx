"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Mail, Phone } from "lucide-react";
import CountryCodeSelect from "@/components/forms/CountryCodeSelect";
import { useCountryDialCodes } from "@/hooks/useCountryDialCodes";
import { useTurnstile } from "@/hooks/useTurnstile";
import { ApiRequestError } from "@/lib/api";
import { submitLead } from "@/lib/leads";
import type { CourseInquiryFormData } from "@/types/courses";
import { ORANGE_GRADIENT } from "./courseBodyStyles";

const inputShell =
  "relative flex h-11.5 items-center rounded-lg border border-[#D2D5DA] bg-white shadow-[0_2px_2px_rgba(0,0,0,0.05)] focus-within:border-primary-700";
const inputClass =
  "h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-slate-900 outline-none placeholder:text-[#6C727F] sm:px-4";

export default function CourseInquiryForm({ data }: { data: CourseInquiryFormData }) {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    message: "",
  });
  const {
    countries,
    selectedCountry,
    setSelectedCountry,
    loading,
    dialCode,
  } = useCountryDialCodes("IN");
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
        source: "COURSE_INQUIRY",
        name: `${form.firstName} ${form.lastName}`.trim() || undefined,
        email: form.email || undefined,
        phone: form.phone ? `${dialCode}${form.phone}` : undefined,
        message: form.message || undefined,
        payload: { firstName: form.firstName, lastName: form.lastName, countryCode: dialCode, page: pathname },
        turnstileToken,
      });
      setStatus("success");
      setStatusMessage("Thanks! Our team will reach out to you shortly.");
      setForm({ firstName: "", lastName: "", email: "", phone: "", message: "" });
    } catch (err) {
      setStatus("error");
      setStatusMessage(err instanceof ApiRequestError ? err.message : "Something went wrong. Please try again.");
    } finally {
      turnstile.reset();
    }
  }

  return (
    <aside
      className="rounded-[23px] shadow-[-1px_4px_4px_rgba(0,0,0,0.25)]"
      style={{
        backgroundImage: "linear-gradient(180deg, #FFFFFF 0%, #C2DCFF 54.33%)",
      }}
    >
      <div className="px-5 pt-7 pb-5 sm:px-6">
        <h3 className="text-center font-heading text-xl font-bold text-black">
          {data.title}
        </h3>

        <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-3.5">
            <InputField
              placeholder={data.firstNamePlaceholder}
              value={form.firstName}
              onChange={(v) => update("firstName", v)}
              autoComplete="given-name"
            />
            <InputField
              placeholder={data.lastNamePlaceholder}
              value={form.lastName}
              onChange={(v) => update("lastName", v)}
              autoComplete="family-name"
            />
          </div>

          <InputField
            type="email"
            placeholder={data.emailPlaceholder}
            value={form.email}
            onChange={(v) => update("email", v)}
            autoComplete="email"
            rightIcon={<Mail className="size-4.5 text-[#6C727F]" strokeWidth={1.8} />}
          />

          <div className={`${inputShell} gap-2 px-2.5 sm:gap-2.5 sm:px-3`}>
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
              value={form.phone}
              onChange={(e) => update("phone", e.target.value)}
              placeholder={data.phonePlaceholder}
              autoComplete="tel-national"
              className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-[#6C727F]"
            />
            <Phone className="size-4.5 shrink-0 text-[#6C727F]" strokeWidth={1.8} />
          </div>

          <textarea
            rows={4}
            value={form.message}
            onChange={(e) => update("message", e.target.value)}
            placeholder={data.messagePlaceholder}
            className="min-h-28 w-full resize-none rounded-lg border border-[#D2D5DA] bg-white px-4 py-3 text-sm text-slate-900 shadow-[0_2px_2px_rgba(0,0,0,0.05)] outline-none placeholder:text-[#6C727F] focus:border-primary-700"
          />

          <button
            type="submit"
            disabled={status === "submitting"}
            className={`inline-flex h-13.5 w-full items-center justify-center rounded-xl text-lg font-bold disabled:cursor-not-allowed disabled:opacity-70 ${ORANGE_GRADIENT}`}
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
    </aside>
  );
}

function InputField({
  placeholder,
  value,
  onChange,
  type = "text",
  autoComplete,
  rightIcon,
}: {
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  autoComplete?: string;
  rightIcon?: ReactNode;
}) {
  return (
    <div className={inputShell}>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={inputClass}
      />
      {rightIcon && <span className="pr-3">{rightIcon}</span>}
    </div>
  );
}
