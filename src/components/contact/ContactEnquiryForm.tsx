"use client";

import { useState, type ReactNode } from "react";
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

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  return (
    <form
      className="mt-8 flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
      }}
    >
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
          className="inline-flex items-center justify-center rounded-lg bg-secondary-700 px-6 py-3.5 text-sm font-bold text-white transition hover:brightness-105 sm:text-base cursor-pointer"
        >
          {data.submitLabel}
        </button>
        <p className="mt-3 max-w-md text-xs leading-5 text-[#94A3B8]">
          {data.disclaimer}
        </p>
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
