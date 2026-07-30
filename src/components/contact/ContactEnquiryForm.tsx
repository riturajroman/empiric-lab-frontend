"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useTurnstile } from "@/hooks/useTurnstile";
import { ApiRequestError } from "@/lib/api";
import { submitLead } from "@/lib/leads";
import type { ContactEnquiryData } from "@/types/contact";

const inputClass =
  "h-11.5 w-full rounded-lg border border-[#D2D5DA] bg-white px-3.5 text-sm text-[#121826] outline-none transition placeholder:text-[#9AA3B2] focus:border-primary-700";

const REASONS = [
  { value: "course-guidance", label: "Course guidance" },
  { value: "batch-information", label: "Batch information" },
  { value: "corporate-training", label: "Corporate / team training" },
  { value: "certification", label: "Certification advice" },
  { value: "partnership", label: "Partnership" },
  { value: "general", label: "General enquiry" },
] as const;

export default function ContactEnquiryForm({
  data,
}: {
  data: ContactEnquiryData["form"];
}) {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    reason: "",
    message: "",
  });
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof typeof form, string>>>({});
  const pathname = usePathname();
  const turnstile = useTurnstile();
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function validate() {
    const errors: Partial<Record<keyof typeof form, string>> = {};
    if (!form.firstName.trim()) errors.firstName = "First name is required";
    if (!form.lastName.trim()) errors.lastName = "Last name is required";
    if (!form.email.trim()) errors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = "Enter a valid email";
    if (!form.phone.trim()) errors.phone = "Phone number is required";
    if (!form.reason) errors.reason = "Please select a reason";
    if (!form.message.trim() || form.message.trim().length < 10) {
      errors.message = "Please share a short message (at least 10 characters)";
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
        throw new Error("Please complete the security check above, then submit again.");
      }
      const reasonMeta = REASONS.find((r) => r.value === form.reason);
      await submitLead({
        source: "CONTACT",
        name: `${form.firstName.trim()} ${form.lastName.trim()}`.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        message: form.message.trim(),
        payload: {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          reason: form.reason,
          reasonLabel: reasonMeta?.label ?? form.reason,
          page: pathname,
        },
        turnstileToken,
      });
      setStatus("success");
      setStatusMessage("Thanks for reaching out! We've emailed you a confirmation and will reply soon.");
      setForm({ firstName: "", lastName: "", email: "", phone: "", reason: "", message: "" });
      setFieldErrors({});
    } catch (err) {
      setStatus("error");
      setStatusMessage(err instanceof ApiRequestError ? err.message : err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      turnstile.reset();
    }
  }

  return (
    <form className="mt-8 flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label={data.firstNameLabel} required error={fieldErrors.firstName}>
          <input
            type="text"
            autoComplete="given-name"
            required
            value={form.firstName}
            onChange={(e) => update("firstName", e.target.value)}
            placeholder={data.firstNamePlaceholder}
            className={inputClass}
          />
        </Field>
        <Field label={data.lastNameLabel} required error={fieldErrors.lastName}>
          <input
            type="text"
            autoComplete="family-name"
            required
            value={form.lastName}
            onChange={(e) => update("lastName", e.target.value)}
            placeholder={data.lastNamePlaceholder}
            className={inputClass}
          />
        </Field>
        <Field label={data.emailLabel} required error={fieldErrors.email}>
          <input
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            placeholder={data.emailPlaceholder}
            className={inputClass}
          />
        </Field>
        <Field label={data.phoneLabel} required error={fieldErrors.phone}>
          <input
            type="tel"
            autoComplete="tel"
            required
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            placeholder={data.phonePlaceholder}
            className={inputClass}
          />
        </Field>
      </div>

      <Field label={data.reasonLabel ?? "Reason for contact"} required error={fieldErrors.reason}>
        <select
          required
          value={form.reason}
          onChange={(e) => update("reason", e.target.value)}
          className={`${inputClass} cursor-pointer`}
        >
          <option value="">Select a reason…</option>
          {REASONS.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      </Field>

      <Field label={data.messageLabel} required error={fieldErrors.message}>
        <textarea
          rows={5}
          required
          minLength={10}
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
          placeholder={data.messagePlaceholder}
          className="min-h-32 w-full resize-y rounded-lg border border-[#D2D5DA] bg-white px-3.5 py-3 text-sm text-[#121826] outline-none transition placeholder:text-[#9AA3B2] focus:border-primary-700"
        />
      </Field>

      <div>
        {turnstile.node}
        <button
          type="submit"
          disabled={status === "submitting"}
          className="mt-3 inline-flex cursor-pointer items-center justify-center rounded-lg bg-secondary-700 px-6 py-3.5 text-sm font-bold text-white transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70 sm:text-base"
        >
          {status === "submitting" ? "Submitting…" : data.submitLabel}
        </button>
        {statusMessage ? (
          <p className={`mt-2 text-xs ${status === "error" ? "text-red-600" : "text-green-700"}`}>
            {statusMessage}
          </p>
        ) : null}
        <p className="mt-3 max-w-md text-xs leading-5 text-[#94A3B8]">{data.disclaimer}</p>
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
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-[#0B1B33]">
        {label}
        {required ? <span className="text-secondary-700"> *</span> : null}
      </span>
      {children}
      {error ? <span className="mt-1 block text-xs text-red-600">{error}</span> : null}
    </label>
  );
}
