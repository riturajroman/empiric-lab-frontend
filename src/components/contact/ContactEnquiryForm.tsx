"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useTurnstile } from "@/hooks/useTurnstile";
import { ApiRequestError } from "@/lib/api";
import { submitLead } from "@/lib/leads";
import type { ContactEnquiryData } from "@/types/contact";

const inputClass =
  "h-11.5 w-full rounded-lg border border-[#D2D5DA] bg-white px-3.5 text-sm text-[#121826] outline-none transition placeholder:text-[#9AA3B2] focus:border-primary-700";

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
    message: "",
  });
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
        source: "CONTACT",
        name: `${form.firstName} ${form.lastName}`.trim() || undefined,
        email: form.email || undefined,
        phone: form.phone || undefined,
        message: form.message || undefined,
        payload: { firstName: form.firstName, lastName: form.lastName, page: pathname },
        turnstileToken,
      });
      setStatus("success");
      setStatusMessage("Thanks for reaching out! We'll get back to you shortly.");
      setForm({ firstName: "", lastName: "", email: "", phone: "", message: "" });
    } catch (err) {
      setStatus("error");
      setStatusMessage(err instanceof ApiRequestError ? err.message : "Something went wrong. Please try again.");
    } finally {
      turnstile.reset();
    }
  }

  return (
    <form className="mt-8 flex flex-col gap-5" onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label={data.firstNameLabel}>
          <input
            type="text"
            autoComplete="given-name"
            value={form.firstName}
            onChange={(e) => update("firstName", e.target.value)}
            placeholder={data.firstNamePlaceholder}
            className={inputClass}
          />
        </Field>
        <Field label={data.lastNameLabel}>
          <input
            type="text"
            autoComplete="family-name"
            value={form.lastName}
            onChange={(e) => update("lastName", e.target.value)}
            placeholder={data.lastNamePlaceholder}
            className={inputClass}
          />
        </Field>
        <Field label={data.emailLabel}>
          <input
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            placeholder={data.emailPlaceholder}
            className={inputClass}
          />
        </Field>
        <Field label={data.phoneLabel}>
          <input
            type="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            placeholder={data.phonePlaceholder}
            className={inputClass}
          />
        </Field>
      </div>

      <Field label={data.messageLabel}>
        <textarea
          rows={5}
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
          placeholder={data.messagePlaceholder}
          className="min-h-32 w-full resize-y rounded-lg border border-[#D2D5DA] bg-white px-3.5 py-3 text-sm text-[#121826] outline-none transition placeholder:text-[#9AA3B2] focus:border-primary-700"
        />
      </Field>

      <div>
        <button
          type="submit"
          disabled={status === "submitting"}
          className="inline-flex items-center justify-center rounded-lg bg-secondary-700 px-6 py-3.5 text-sm font-bold text-white transition hover:brightness-105 sm:text-base cursor-pointer disabled:cursor-not-allowed disabled:opacity-70"
        >
          {status === "submitting" ? "Submitting…" : data.submitLabel}
        </button>
        {statusMessage ? (
          <p className={`mt-2 text-xs ${status === "error" ? "text-red-600" : "text-green-700"}`}>
            {statusMessage}
          </p>
        ) : null}
        <p className="mt-3 max-w-md text-xs leading-5 text-[#94A3B8]">
          {data.disclaimer}
        </p>
        {turnstile.node}
      </div>
    </form>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-[#0B1B33]">
        {label}
      </span>
      {children}
    </label>
  );
}
