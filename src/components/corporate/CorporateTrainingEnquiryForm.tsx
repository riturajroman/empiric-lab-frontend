"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import CountryCodeSelect from "@/components/forms/CountryCodeSelect";
import { useCountryDialCodes } from "@/hooks/useCountryDialCodes";
import { useTurnstile } from "@/hooks/useTurnstile";
import { ApiRequestError } from "@/lib/api";
import { submitLead } from "@/lib/leads";
import { useToast } from "@/components/admin/Toast";

const inputClass =
  "h-11 w-full rounded-xl border border-[#DCE5F0] bg-white px-3.5 text-sm text-[#0F172A] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] outline-none transition placeholder:text-[#94A3B8] hover:border-[#B8C9DE] focus:border-primary-700 focus:ring-2 focus:ring-primary-700/15";

const selectClass = `${inputClass} appearance-none`;

const phoneShell =
  "flex h-11 items-center gap-2 rounded-xl border border-[#DCE5F0] bg-white px-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] transition focus-within:border-primary-700 focus-within:ring-2 focus-within:ring-primary-700/15 sm:px-3";

const TRAINING_MODES = [
  { value: "classroom", label: "Classroom" },
  { value: "live-online", label: "Live Online" },
  { value: "hybrid", label: "Hybrid" },
] as const;

const EMPLOYEE_RANGES = [
  { value: "1-50", label: "1 – 50" },
  { value: "51-200", label: "51 – 200" },
  { value: "201-1000", label: "201 – 1,000" },
  { value: "1000+", label: "1,000+" },
] as const;

const TIMELINES = [
  { value: "asap", label: "As soon as possible" },
  { value: "1-month", label: "Within 1 month" },
  { value: "1-3-months", label: "1 – 3 months" },
  { value: "3-6-months", label: "3 – 6 months" },
  { value: "exploring", label: "Just exploring" },
] as const;

const HEAR_ABOUT = [
  { value: "google", label: "Google / Search" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "referral", label: "Referral" },
  { value: "event", label: "Event / Webinar" },
  { value: "existing-client", label: "Existing client" },
  { value: "other", label: "Other" },
] as const;

type FormState = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  jobTitle: string;
  employees: string;
  requirement: string;
  trainingMode: string;
  timeline: string;
  hearAbout: string;
};

const EMPTY: FormState = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  company: "",
  jobTitle: "",
  employees: "",
  requirement: "",
  trainingMode: "",
  timeline: "",
  hearAbout: "",
};

export default function CorporateTrainingEnquiryForm() {
  const toast = useToast();
  const pathname = usePathname();
  const turnstile = useTurnstile();
  const {
    countries,
    selectedCountry,
    setSelectedCountry,
    loading,
    dialCode,
  } = useCountryDialCodes("IN");
  const [form, setForm] = useState<FormState>(EMPTY);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");

  function update(field: keyof FormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function validate() {
    const errors: Partial<Record<keyof FormState, string>> = {};
    if (!form.firstName.trim()) errors.firstName = "First name is required";
    if (!form.lastName.trim()) errors.lastName = "Last name is required";
    if (!form.email.trim()) errors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = "Enter a valid email";
    if (!form.phone.trim()) errors.phone = "Phone number is required";
    if (!form.company.trim()) errors.company = "Company name is required";
    if (!form.requirement.trim() || form.requirement.trim().length < 10) {
      errors.requirement = "Please describe your training needs (at least 10 characters)";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;
    if (!validate()) {
      setStatus("error");
      setStatusMessage("Please fill in all required fields.");
      return;
    }
    setStatus("submitting");
    setStatusMessage("");
    try {
      const turnstileToken = await turnstile.execute();
      if (!turnstileToken && turnstile.enabled) {
        throw new Error("Please complete the security check, then submit again.");
      }
      const modeLabel = TRAINING_MODES.find((m) => m.value === form.trainingMode)?.label ?? form.trainingMode;
      const timelineLabel = TIMELINES.find((t) => t.value === form.timeline)?.label ?? form.timeline;
      const hearLabel = HEAR_ABOUT.find((h) => h.value === form.hearAbout)?.label ?? form.hearAbout;
      const employeesLabel = EMPLOYEE_RANGES.find((r) => r.value === form.employees)?.label ?? form.employees;
      const phoneNational = form.phone.trim().replace(/^\+/, "");

      await submitLead({
        source: "CORPORATE_TRAINING",
        name: `${form.firstName.trim()} ${form.lastName.trim()}`.trim(),
        email: form.email.trim(),
        phone: `${dialCode}${phoneNational}`,
        message: form.requirement.trim(),
        payload: {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          company: form.company.trim(),
          jobTitle: form.jobTitle.trim(),
          employees: employeesLabel || form.employees,
          requirement: form.requirement.trim(),
          trainingMode: modeLabel || form.trainingMode,
          timeline: timelineLabel || form.timeline,
          hearAbout: hearLabel || form.hearAbout,
          countryCode: dialCode,
          phoneNational,
          page: pathname,
        },
        turnstileToken,
      });
      setStatus("success");
      setStatusMessage("Thanks! We've emailed you a confirmation and our team will follow up shortly.");
      toast.success("Thanks! We've emailed you a confirmation and our team will follow up shortly.");
      setForm(EMPTY);
      setFieldErrors({});
    } catch (err) {
      setStatus("error");
      const msg =
        err instanceof ApiRequestError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Something went wrong. Please try again.";
      setStatusMessage(msg);
      toast.error(msg);
    } finally {
      turnstile.reset();
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="relative mx-auto max-w-6xl">
      <div className="mb-8 flex flex-col gap-4 sm:mb-9 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-primary-700 uppercase">
            Get in touch
          </p>
          <h2 className="mt-2 font-heading text-[26px] leading-tight font-bold tracking-tight text-[#0B1B33] sm:text-[32px]">
            Request Corporate Training
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#64748B] sm:text-[15px]">
            Share your training needs and we&apos;ll design the right solution for your team.
          </p>
        </div>
        <div className="hidden shrink-0 rounded-2xl border border-[#D7E4F4] bg-white/80 px-4 py-3 text-right sm:block">
          <p className="text-[11px] font-semibold tracking-wide text-[#64748B] uppercase">Response time</p>
          <p className="mt-0.5 font-heading text-sm font-bold text-[#0B1B33]">Within 1 business day</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 xl:grid-cols-3">
        <Field label="First Name" required error={fieldErrors.firstName}>
          <input
            required
            autoComplete="given-name"
            value={form.firstName}
            onChange={(e) => update("firstName", e.target.value)}
            className={inputClass}
            placeholder="First name"
          />
        </Field>
        <Field label="Last Name" required error={fieldErrors.lastName}>
          <input
            required
            autoComplete="family-name"
            value={form.lastName}
            onChange={(e) => update("lastName", e.target.value)}
            className={inputClass}
            placeholder="Last name"
          />
        </Field>
        <Field label="Email" required error={fieldErrors.email}>
          <input
            type="email"
            required
            autoComplete="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            className={inputClass}
            placeholder="you@company.com"
          />
        </Field>
        <Field label="Phone Number" required error={fieldErrors.phone}>
          <div className={phoneShell}>
            <CountryCodeSelect
              countries={countries}
              selectedCode={selectedCountry}
              loading={loading}
              onSelect={setSelectedCountry}
            />
            <span className="h-5 w-px shrink-0 bg-[#DCE5F0]" aria-hidden />
            <input
              type="tel"
              inputMode="tel"
              required
              autoComplete="tel-national"
              value={form.phone}
              onChange={(e) => update("phone", e.target.value)}
              className="min-w-0 flex-1 bg-transparent text-sm text-[#0F172A] outline-none placeholder:text-[#94A3B8]"
              placeholder="Phone number"
            />
          </div>
        </Field>
        <Field label="Company Name" required error={fieldErrors.company}>
          <input
            required
            autoComplete="organization"
            value={form.company}
            onChange={(e) => update("company", e.target.value)}
            className={inputClass}
            placeholder="Your organisation"
          />
        </Field>
        <Field label="Job Title" error={fieldErrors.jobTitle}>
          <input
            autoComplete="organization-title"
            value={form.jobTitle}
            onChange={(e) => update("jobTitle", e.target.value)}
            className={inputClass}
            placeholder="e.g. L&D Manager"
          />
        </Field>
        <Field label="Number of Employees" error={fieldErrors.employees}>
          <select value={form.employees} onChange={(e) => update("employees", e.target.value)} className={selectClass}>
            <option value="">Select range</option>
            {EMPLOYEE_RANGES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Preferred Training Mode" error={fieldErrors.trainingMode}>
          <select
            value={form.trainingMode}
            onChange={(e) => update("trainingMode", e.target.value)}
            className={selectClass}
          >
            <option value="">Select mode</option>
            {TRAINING_MODES.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Preferred Timeline" error={fieldErrors.timeline}>
          <select value={form.timeline} onChange={(e) => update("timeline", e.target.value)} className={selectClass}>
            <option value="">Select timeline</option>
            {TIMELINES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="How did you hear about us?" error={fieldErrors.hearAbout}>
          <select value={form.hearAbout} onChange={(e) => update("hearAbout", e.target.value)} className={selectClass}>
            <option value="">Select option</option>
            {HEAR_ABOUT.map((h) => (
              <option key={h.value} value={h.value}>
                {h.label}
              </option>
            ))}
          </select>
        </Field>
        <div className="sm:col-span-2 xl:col-span-3">
          <Field label="Training Requirement" required error={fieldErrors.requirement}>
            <textarea
              required
              rows={3}
              minLength={10}
              value={form.requirement}
              onChange={(e) => update("requirement", e.target.value)}
              className="min-h-24 w-full resize-y rounded-xl border border-[#DCE5F0] bg-white px-3.5 py-3 text-sm text-[#0F172A] outline-none transition placeholder:text-[#94A3B8] hover:border-[#B8C9DE] focus:border-primary-700 focus:ring-2 focus:ring-primary-700/15"
              placeholder="Roles, skills, certifications, batch size, locations…"
            />
          </Field>
        </div>
      </div>

      <div className="mt-7 flex flex-col gap-4 rounded-2xl border border-[#D7E4F4] bg-white/70 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="min-w-0 space-y-2">
          {turnstile.node}
          {statusMessage ? (
            <p className={`text-xs ${status === "error" ? "text-red-600" : "text-green-700"}`}>{statusMessage}</p>
          ) : (
            <p className="text-xs leading-5 text-[#94A3B8]">
              Your information is safe with us. We respect your privacy.
            </p>
          )}
        </div>
        <button
          type="submit"
          disabled={status === "submitting"}
          className="brand-gradient inline-flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-xl px-8 text-sm font-bold text-white shadow-[0_10px_24px_rgba(254,100,49,0.28)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {status === "submitting" ? "Sending…" : "Send Corporate Enquiry"}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-[13px] font-semibold text-[#334155]">
        {label}
        {required ? <span className="text-red-500"> *</span> : null}
      </span>
      {children}
      {error ? <span className="mt-1 block text-xs text-red-600">{error}</span> : null}
    </label>
  );
}
