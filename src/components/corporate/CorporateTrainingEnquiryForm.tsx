"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import CountryCodeSelect from "@/components/forms/CountryCodeSelect";
import { useCountryDialCodes } from "@/hooks/useCountryDialCodes";
import { ApiRequestError } from "@/lib/api";
import { submitLead } from "@/lib/leads";
import { useToast } from "@/components/admin/Toast";
import DpdpConsentCheckbox from "@/components/forms/DpdpConsentCheckbox";

const inputClass =
  "h-10 w-full rounded-lg border border-[#C5D3E5] bg-white px-3 text-sm font-medium text-[#0B1B33] shadow-none outline-none transition placeholder:text-[#64748B] hover:border-[#9FB4CE] focus:border-primary-700 focus:ring-2 focus:ring-primary-700/15";

const selectClass = `${inputClass} appearance-none`;

const phoneShell =
  "flex h-10 items-center gap-2 rounded-lg border border-[#C5D3E5] bg-white px-2.5 transition focus-within:border-primary-700 focus-within:ring-2 focus-within:ring-primary-700/15 sm:px-3";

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
  const {
    countries,
    selectedCountry,
    setSelectedCountry,
    loading,
    dialCode,
  } = useCountryDialCodes("IN");
  const [form, setForm] = useState<FormState>(EMPTY);
  const [agreed, setAgreed] = useState(false);
  const [consentError, setConsentError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormState | "consent", string>>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");

  function update(field: keyof FormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function validate() {
    const errors: Partial<Record<keyof FormState | "consent", string>> = {};
    if (!form.firstName.trim()) errors.firstName = "First name is required";
    if (!form.lastName.trim()) errors.lastName = "Last name is required";
    if (!form.email.trim()) errors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = "Enter a valid email";
    const cleanDigits = form.phone.replace(/\D/g, "");
    if (!cleanDigits) errors.phone = "Phone number is required";
    else if (cleanDigits.length < 7 || cleanDigits.length > 15) {
      errors.phone = "Enter 7 to 15 digits";
    }
    if (!form.company.trim()) errors.company = "Company name is required";
    if (!form.requirement.trim() || form.requirement.trim().length < 10) {
      errors.requirement = "Please describe your training needs (at least 10 characters)";
    }
    if (!agreed) {
      errors.consent = "Please agree to the data collection terms to proceed";
      setConsentError("Please agree to the data collection terms to proceed");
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
      });
      setStatus("success");
      setStatusMessage("Thanks! We've emailed you a confirmation and our team will follow up shortly.");
      toast.success("Thanks! We've emailed you a confirmation and our team will follow up shortly.");
      setForm(EMPTY);
      setFieldErrors({});
      setAgreed(false);
      setConsentError("");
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
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="relative mx-auto max-w-6xl">
      <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-primary-700 uppercase">
            Get in touch
          </p>
          <h2 className="mt-1.5 font-heading text-[22px] leading-tight font-bold tracking-tight text-[#0B1B33] sm:text-[26px]">
            Request Corporate Training
          </h2>
          <p className="mt-1.5 text-sm leading-6 text-[#475569]">
            Share your training needs and we&apos;ll design the right solution for your team.
          </p>
        </div>
        <div className="hidden shrink-0 rounded-xl border border-[#D7E4F4] bg-white px-3.5 py-2.5 text-right lg:block">
          <p className="text-[11px] font-semibold tracking-wide text-[#64748B] uppercase">Response time</p>
          <p className="mt-0.5 font-heading text-sm font-bold text-[#0B1B33]">Within 1 business day</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="First Name" required error={fieldErrors.firstName}>
          <input
            required
            autoComplete="given-name"
            value={form.firstName}
            onChange={(e) => update("firstName", e.target.value)}
            className={inputClass}
            placeholder="Enter your first name"
          />
        </Field>
        <Field label="Last Name" required error={fieldErrors.lastName}>
          <input
            required
            autoComplete="family-name"
            value={form.lastName}
            onChange={(e) => update("lastName", e.target.value)}
            className={inputClass}
            placeholder="Enter your last name"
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
            placeholder="Enter your email id"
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
              inputMode="numeric"
              required
              pattern="[0-9]{7,15}"
              minLength={7}
              maxLength={15}
              autoComplete="tel-national"
              value={form.phone}
              onChange={(e) => update("phone", e.target.value.replace(/\D/g, "").slice(0, 15))}
              className="min-w-0 flex-1 bg-transparent text-sm font-medium text-[#0B1B33] outline-none placeholder:text-[#64748B]"
              placeholder="Enter your phone number"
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
            <option value="">Number of employees</option>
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
            <option value="">Preferred training mode</option>
            {TRAINING_MODES.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Preferred Timeline" error={fieldErrors.timeline}>
          <select value={form.timeline} onChange={(e) => update("timeline", e.target.value)} className={selectClass}>
            <option value="">Preferred timeline</option>
            {TIMELINES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="How did you hear about us?" error={fieldErrors.hearAbout}>
          <select value={form.hearAbout} onChange={(e) => update("hearAbout", e.target.value)} className={selectClass}>
            <option value="">How did you hear about us?</option>
            {HEAR_ABOUT.map((h) => (
              <option key={h.value} value={h.value}>
                {h.label}
              </option>
            ))}
          </select>
        </Field>
        <div className="sm:col-span-2 lg:col-span-3">
          <Field label="Training Requirement" required error={fieldErrors.requirement}>
            <textarea
              required
              rows={2}
              minLength={10}
              value={form.requirement}
              onChange={(e) => update("requirement", e.target.value)}
              className="min-h-16 w-full resize-y rounded-lg border border-[#C5D3E5] bg-white px-3 py-2 text-sm font-medium text-[#0B1B33] outline-none transition placeholder:text-[#64748B] hover:border-[#9FB4CE] focus:border-primary-700 focus:ring-2 focus:ring-primary-700/15"
              placeholder="Roles, skills, certifications, batch size, locations…"
            />
          </Field>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 rounded-xl border border-[#D7E4F4] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1 pr-2">
          <DpdpConsentCheckbox
            checked={agreed}
            onChange={(val) => {
              setAgreed(val);
              if (val) {
                setConsentError("");
                setFieldErrors((prev) => ({ ...prev, consent: undefined }));
              }
            }}
            error={fieldErrors.consent || consentError}
          />
          {statusMessage ? (
            <p className={`mt-1.5 text-xs ${status === "error" ? "text-red-600" : "text-green-700"}`}>{statusMessage}</p>
          ) : null}
        </div>
        <button
          type="submit"
          disabled={status === "submitting"}
          className="brand-gradient inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-lg px-6 text-sm font-bold text-white shadow-[0_10px_24px_rgba(254,100,49,0.28)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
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
      <span className="mb-1.5 block text-[13px] font-semibold text-[#0B1B33]">
        {label}
        {required ? <span className="text-secondary-700"> *</span> : null}
      </span>
      {children}
      {error ? <span className="mt-1 block text-xs text-red-600">{error}</span> : null}
    </label>
  );
}
