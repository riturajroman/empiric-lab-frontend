"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Phone } from "lucide-react";
import CountryCodeSelect from "@/components/forms/CountryCodeSelect";
import { useCountryDialCodes } from "@/hooks/useCountryDialCodes";
import { ApiRequestError } from "@/lib/api";
import { registerForWebinar, submitLead } from "@/lib/leads";
import { useToast } from "@/components/admin/Toast";

export default function WebinarRegistrationForm({
  webinarId,
  webinarTitle,
}: {
  webinarId?: string;
  webinarTitle?: string;
} = {}) {
  const toast = useToast();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    company: "",
    jobTitle: "",
    message: "",
  });
  const {
    countries,
    selectedCountry,
    setSelectedCountry,
    loading,
    dialCode,
  } = useCountryDialCodes();
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;
    const cleanDigits = form.phone.replace(/\D/g, "");
    if (!cleanDigits || cleanDigits.length < 7 || cleanDigits.length > 15) {
      const msg = "Please enter a valid phone number (7 to 15 digits)";
      setStatus("error");
      setStatusMessage(msg);
      toast.error(msg);
      return;
    }
    setStatus("submitting");
    setStatusMessage("");
    const phone = `${dialCode}${cleanDigits}`;
    try {
      if (webinarId) {
        await registerForWebinar(webinarId, { name: form.fullName, email: form.email, phone });
      } else {
        await submitLead({
          source: "WEBINAR_REGISTRATION",
          name: form.fullName || undefined,
          email: form.email || undefined,
          phone,
          message: form.message || undefined,
          payload: { company: form.company, jobTitle: form.jobTitle, webinarTitle },
        });
      }
      setStatus("success");
      setStatusMessage("You're registered! Check your email for joining details.");
      toast.success("You're registered! Check your email for joining details.");
      setForm({ fullName: "", email: "", phone: "", company: "", jobTitle: "", message: "" });
    } catch (err) {
      setStatus("error");
      const msg = err instanceof ApiRequestError ? err.message : "Something went wrong. Please try again.";
      setStatusMessage(msg);
      toast.error(msg);
    }
  }

  return (
    <aside id="register" className="scroll-mt-2.5 lg:sticky lg:top-2.5">
      <div className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-[0_16px_44px_rgba(15,23,42,0.08)] sm:p-6">
        <h3 className="font-heading text-xl font-bold tracking-tight text-[#0B1B33] sm:text-[22px]">
          Webinar Registration
        </h3>

        <form className="mt-6 flex flex-col gap-5" onSubmit={handleSubmit}>
          <UnderlineField
            label="Full Name"
            required
            value={form.fullName}
            onChange={(v) => update("fullName", v)}
            autoComplete="name"
          />
          <UnderlineField
            label="Email"
            required
            type="email"
            value={form.email}
            onChange={(v) => update("email", v)}
            autoComplete="email"
            placeholder="Enter your email id"
          />

          <div>
            <label className="sr-only" htmlFor="webinar-phone">
              Phone Number
            </label>
            <div className="flex items-end gap-2 border-b border-[#D8DEE8] pb-2 focus-within:border-primary-700">
              <CountryCodeSelect
                countries={countries}
                selectedCode={selectedCountry}
                loading={loading}
                onSelect={setSelectedCountry}
              />
              <input type="hidden" name="countryCode" value={dialCode} />
              <input
                id="webinar-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                required
                pattern="[0-9]{7,15}"
                minLength={7}
                maxLength={15}
                value={form.phone}
                onChange={(e) => update("phone", e.target.value.replace(/\D/g, "").slice(0, 15))}
                placeholder="Enter your phone number"
                className="min-w-0 flex-1 bg-transparent py-1.5 text-sm text-[#0F172A] outline-none placeholder:text-[#94A3B8]"
              />
              <Phone className="mb-1.5 size-4 shrink-0 text-[#94A3B8]" strokeWidth={1.8} />
            </div>
          </div>

          <UnderlineField
            label="Company Name (optional)"
            value={form.company}
            onChange={(v) => update("company", v)}
            autoComplete="organization"
          />
          <UnderlineField
            label="Job Title (optional)"
            value={form.jobTitle}
            onChange={(v) => update("jobTitle", v)}
            autoComplete="organization-title"
          />
          <UnderlineField
            label="Message (optional)"
            value={form.message}
            onChange={(v) => update("message", v)}
          />

          <button
            type="submit"
            disabled={status === "submitting"}
            className="brand-gradient mt-1 inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-lg text-[15px] font-bold text-white shadow-[0_8px_20px_rgba(253,51,31,0.28)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {status === "submitting" ? "Registering…" : "Register Now"}
          </button>
          {statusMessage ? (
            <div
              className={`rounded-xl p-3 text-xs leading-relaxed font-medium shadow-xs ${
                status === "error"
                  ? "border border-amber-300 bg-amber-50 text-amber-900"
                  : "border border-emerald-300 bg-emerald-50 text-emerald-900"
              }`}
            >
              {statusMessage}
            </div>
          ) : null}

          <p className="flex items-start gap-2 text-[11px] leading-relaxed text-[#64748B]">
            <Check
              className="mt-0.5 size-3.5 shrink-0 text-primary-700"
              strokeWidth={2.5}
            />
            <span>
              By providing your contact details you agreed to our{" "}
              <Link
                href="/privacy-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#0B1B33] hover:underline"
              >
                Privacy Policy
              </Link>{" "}
              &{" "}
              <Link
                href="/terms-conditions"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#0B1B33] hover:underline"
              >
                Terms and Conditions
              </Link>
              .
            </span>
          </p>
        </form>
      </div>
    </aside>
  );
}

function UnderlineField({
  label,
  required,
  type = "text",
  value,
  onChange,
  autoComplete,
  placeholder,
}: {
  label: string;
  required?: boolean;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="sr-only">
        {label}
        {required ? " (required)" : ""}
      </span>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || `${label}${required ? "*" : ""}`}
        autoComplete={autoComplete}
        className="w-full border-b border-[#D8DEE8] bg-transparent py-2 text-sm text-[#0F172A] outline-none transition placeholder:text-[#94A3B8] focus:border-primary-700"
      />
    </label>
  );
}
