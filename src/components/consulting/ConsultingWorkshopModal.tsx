"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import CountryCodeSelect from "@/components/forms/CountryCodeSelect";
import { useCountryDialCodes } from "@/hooks/useCountryDialCodes";
import { ApiRequestError } from "@/lib/api";
import { submitLead } from "@/lib/leads";
import { useToast } from "@/components/admin/Toast";
import DpdpConsentCheckbox from "@/components/forms/DpdpConsentCheckbox";

const inputClass =
  "h-11 w-full rounded-lg border border-[#D2D5DA] bg-white px-3.5 text-sm text-[#121826] outline-none transition placeholder:text-[#9AA3B2] focus:border-primary-700";

const selectClass = `${inputClass} appearance-none`;

const phoneShell =
  "flex h-11 items-center gap-2 rounded-lg border border-[#D2D5DA] bg-white px-2.5 focus-within:border-primary-700 sm:px-3";

const INTERESTS = [
  { value: "sap-transformation-workshop", label: "SAP Transformation Workshop" },
  { value: "schedule-discovery", label: "Schedule Discovery" },
  { value: "assess-integration", label: "Assess Integration (SAP Integration Suite)" },
  { value: "build-ai-roadmap", label: "Build AI Roadmap" },
  { value: "business-ai-advisory", label: "SAP Business AI Advisory" },
  { value: "integration-modernization", label: "Integration Modernization" },
  { value: "safe-agile", label: "SAFe Agile Transformation" },
  { value: "other", label: "Other consulting need" },
] as const;

const TIMELINES = [
  { value: "asap", label: "As soon as possible" },
  { value: "2-weeks", label: "Within 2 weeks" },
  { value: "1-month", label: "Within 1 month" },
  { value: "1-3-months", label: "1 – 3 months" },
  { value: "exploring", label: "Just exploring" },
] as const;

type FormState = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  jobTitle: string;
  interest: string;
  timeline: string;
  message: string;
};

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function interestFromPrefill(prefill: string) {
  const needle = prefill.trim().toLowerCase();
  if (!needle) return "";
  const match = INTERESTS.find(
    (i) => i.label.toLowerCase() === needle || i.value === needle || needle.includes(i.label.toLowerCase().slice(0, 12)),
  );
  return match?.value ?? "other";
}

function emptyForm(interestPrefill: string): FormState {
  return {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    company: "",
    jobTitle: "",
    interest: interestFromPrefill(interestPrefill),
    timeline: "",
    message: "",
  };
}

export default function ConsultingWorkshopModal({
  open,
  onClose,
  interest: interestPrefill = "",
}: {
  open: boolean;
  onClose: () => void;
  interest?: string;
}) {
  const isClient = useIsClient();

  // Unmount when closed so form state resets without setState-in-effect.
  if (!open || !isClient) return null;

  return createPortal(
    <ConsultingWorkshopModalContent interestPrefill={interestPrefill} onClose={onClose} />,
    document.body,
  );
}

function ConsultingWorkshopModalContent({
  interestPrefill,
  onClose,
}: {
  interestPrefill: string;
  onClose: () => void;
}) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const toast = useToast();
  const {
    countries,
    selectedCountry,
    setSelectedCountry,
    loading,
    dialCode,
  } = useCountryDialCodes("IN");

  const [form, setForm] = useState(() => emptyForm(interestPrefill));
  const [agreed, setAgreed] = useState(false);
  const [consentError, setConsentError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormState | "consent", string>>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  useEffect(() => {
    if (status !== "success") return;
    const t = window.setTimeout(() => onClose(), 2500);
    return () => window.clearTimeout(t);
  }, [status, onClose]);

  function update(field: keyof FormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function validate() {
    const errors: Partial<Record<keyof FormState | "consent", string>> = {};
    if (!form.firstName.trim()) errors.firstName = "Required";
    if (!form.lastName.trim()) errors.lastName = "Required";
    if (!form.email.trim()) errors.email = "Required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = "Invalid email";
    const cleanDigits = form.phone.replace(/\D/g, "");
    if (!cleanDigits) errors.phone = "Required";
    else if (cleanDigits.length < 7 || cleanDigits.length > 15) {
      errors.phone = "Enter 7 to 15 digits";
    }
    if (!form.company.trim()) errors.company = "Required";
    if (!form.message.trim() || form.message.trim().length < 10) {
      errors.message = "Please share at least 10 characters";
    }
    if (!agreed) {
      errors.consent = "Please agree to the data collection terms to proceed";
      setConsentError("Please agree to the data collection terms to proceed");
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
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
      const interestMeta = INTERESTS.find((i) => i.value === form.interest);
      const timelineLabel = TIMELINES.find((t) => t.value === form.timeline)?.label ?? form.timeline;
      const phoneNational = form.phone.trim().replace(/^\+/, "");

      await submitLead({
        source: "CONSULTING_WORKSHOP",
        name: `${form.firstName.trim()} ${form.lastName.trim()}`.trim(),
        email: form.email.trim(),
        phone: `${dialCode}${phoneNational}`,
        message: form.message.trim(),
        payload: {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          company: form.company.trim(),
          jobTitle: form.jobTitle.trim(),
          interest: form.interest,
          interestLabel: interestMeta?.label || interestPrefill || form.interest,
          timeline: timelineLabel || form.timeline,
          countryCode: dialCode,
          phoneNational,
          page: pathname,
        },
      });
      setStatus("success");
      setStatusMessage("Thanks! Confirmation emailed — our consulting team will follow up soon.");
      toast.success("Thanks! Confirmation emailed — our consulting team will follow up soon.");
      setForm(emptyForm(interestPrefill));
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
    }
  }

  return (
    <div className="fixed inset-0 z-160 flex items-end justify-center sm:items-center sm:p-4" role="presentation">
      <button type="button" aria-label="Close dialog" className="absolute inset-0 cursor-pointer bg-slate-900/55" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-primary-700 uppercase">Consulting</p>
            <h2 id={titleId} className="font-heading text-lg font-bold text-slate-900 sm:text-xl">
              Book a Digital Transformation Workshop
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Tell us your goals — we&apos;ll propose a focused workshop agenda.
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
          >
            <X className="size-4" />
          </button>
        </div>

        <form className="flex min-h-0 flex-1 flex-col" onSubmit={handleSubmit} noValidate>
          <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <Field label="First Name" required error={fieldErrors.firstName}>
                <input
                  required
                  value={form.firstName}
                  onChange={(e) => update("firstName", e.target.value)}
                  className={inputClass}
                  placeholder="Enter your first name"
                />
              </Field>
              <Field label="Last Name" required error={fieldErrors.lastName}>
                <input
                  required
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
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  className={inputClass}
                  placeholder="Enter your email id"
                />
              </Field>
              <Field label="Phone" required error={fieldErrors.phone}>
                <div className={phoneShell}>
                  <CountryCodeSelect
                    countries={countries}
                    selectedCode={selectedCountry}
                    loading={loading}
                    onSelect={setSelectedCountry}
                  />
                  <span className="h-5 w-px shrink-0 bg-[#D2D5DA]" aria-hidden />
                  <input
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
                    className="min-w-0 flex-1 bg-transparent text-sm text-[#121826] outline-none placeholder:text-[#9AA3B2]"
                  />
                </div>
              </Field>
              <Field label="Company Name" required error={fieldErrors.company}>
                <input
                  required
                  value={form.company}
                  onChange={(e) => update("company", e.target.value)}
                  className={inputClass}
                  placeholder="Company name"
                />
              </Field>
              <Field label="Job Title" error={fieldErrors.jobTitle}>
                <input
                  value={form.jobTitle}
                  onChange={(e) => update("jobTitle", e.target.value)}
                  className={inputClass}
                  placeholder="Job title"
                />
              </Field>
              <Field label="Workshop interest" error={fieldErrors.interest}>
                <select value={form.interest} onChange={(e) => update("interest", e.target.value)} className={selectClass}>
                  <option value="">Workshop interest</option>
                  {INTERESTS.map((i) => (
                    <option key={i.value} value={i.value}>
                      {i.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Preferred timeline" error={fieldErrors.timeline}>
                <select value={form.timeline} onChange={(e) => update("timeline", e.target.value)} className={selectClass}>
                  <option value="">Preferred timeline</option>
                  {TIMELINES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </Field>
              <div className="sm:col-span-2">
                <Field label="Goals / notes" required error={fieldErrors.message}>
                  <textarea
                    required
                    rows={3}
                    minLength={10}
                    value={form.message}
                    onChange={(e) => update("message", e.target.value)}
                    className="min-h-20 w-full resize-y rounded-lg border border-[#D2D5DA] bg-white px-3.5 py-3 text-sm outline-none focus:border-primary-700"
                    placeholder="What outcomes should this workshop unlock?"
                  />
                </Field>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 bg-slate-50 px-5 py-4 sm:px-6">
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
              className="mb-3.5"
            />
            <button
              type="submit"
              disabled={status === "submitting"}
              className="brand-gradient inline-flex w-full cursor-pointer items-center justify-center rounded-lg px-5 py-3 text-sm font-bold text-white transition hover:brightness-105 disabled:opacity-70 sm:w-auto"
            >
              {status === "submitting" ? "Submitting…" : "Request Workshop"}
            </button>
            {statusMessage ? (
              <p className={`mt-2 text-xs ${status === "error" ? "text-red-600" : "text-green-700"}`}>{statusMessage}</p>
            ) : null}
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block" aria-label={label}>
      {children}
      {error ? <span className="mt-1 block text-[11px] text-red-600">{error}</span> : null}
    </label>
  );
}
