"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ChevronDown, Mail, Phone } from "lucide-react";
import type { CourseInquiryFormData } from "@/types/courses";
import { ORANGE_GRADIENT } from "./courseBodyStyles";

export default function CourseInquiryForm({ data }: { data: CourseInquiryFormData }) {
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
    <aside
      className="rounded-[23px] shadow-[-1px_4px_4px_rgba(0,0,0,0.25)]"
      style={{
        backgroundImage: "linear-gradient(180deg, #FFFFFF 0%, #C2DCFF 54.33%)",
      }}
    >
      <div className="px-5 pt-7 pb-6 sm:px-6">
        <h3 className="text-center font-heading text-2xl font-bold text-black">
          {data.title}
        </h3>
        <p className="mt-2 text-center text-sm leading-relaxed text-black/80">
          {data.subtitle}
        </p>

        <form
          className="mt-8 flex flex-col gap-5"
          onSubmit={(e) => {
            e.preventDefault();
          }}
        >
          <div className="grid grid-cols-2 gap-3.5">
            <FloatingField
              label={data.firstNameLabel}
              required
              placeholder={data.firstNamePlaceholder}
              value={form.firstName}
              onChange={(v) => update("firstName", v)}
            />
            <FloatingField
              label={data.lastNameLabel}
              required
              placeholder={data.lastNamePlaceholder}
              value={form.lastName}
              onChange={(v) => update("lastName", v)}
            />
          </div>

          <FloatingField
            label={data.emailLabel}
            required
            type="email"
            placeholder={data.emailPlaceholder}
            value={form.email}
            onChange={(v) => update("email", v)}
            rightIcon={<Mail className="size-4.5 text-[#6C727F]" strokeWidth={1.8} />}
          />

          <label className="relative block">
            <span className="absolute -top-2 left-3 z-10 bg-white px-1.5 text-xs font-semibold text-[#121826]">
              {data.phoneLabel}
            </span>
            <div className="flex h-11.5 items-center gap-2 rounded-lg border border-[#D2D5DA] bg-white px-3 shadow-[0_2px_2px_rgba(0,0,0,0.05)] sm:px-4">
              <button
                type="button"
                className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-[#6C727F]"
                aria-label="Select country"
              >
                <UsFlagIcon />
                <ChevronDown className="size-3.5" strokeWidth={2} />
                <span>{data.countryCode}</span>
              </button>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
                placeholder={data.phonePlaceholder}
                className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-[#6C727F]"
              />
              <Phone className="size-4.5 shrink-0 text-[#6C727F]" strokeWidth={1.8} />
            </div>
          </label>

          <label className="relative block">
            <span className="absolute -top-2 left-3 z-10 inline-flex gap-0.5 bg-white px-1.5 text-xs font-semibold text-[#121826]">
              {data.messageLabel}
              <span className="text-red-500">*</span>
            </span>
            <textarea
              rows={4}
              value={form.message}
              onChange={(e) => update("message", e.target.value)}
              placeholder={data.messagePlaceholder}
              className="min-h-28 w-full resize-none rounded-lg border border-[#D2D5DA] bg-white px-4 py-3 text-sm text-slate-900 shadow-[0_2px_2px_rgba(0,0,0,0.05)] outline-none placeholder:text-[#6C727F] focus:border-primary-700"
            />
          </label>
        </form>
      </div>

      <div className="border-t border-[#B8C9E0]/80 px-5 pt-4 pb-5 sm:px-6">
        <p className="text-center text-sm leading-relaxed text-black">
          {data.termsPrefix}
          <Link href={data.termsHref} className="underline underline-offset-2">
            {data.termsLabel}
          </Link>
          {data.privacyConnector}
          <Link href={data.privacyHref} className="underline underline-offset-2">
            {data.privacyLabel}
          </Link>
        </p>
        <button
          type="submit"
          className={`mt-4 inline-flex h-13.5 w-full items-center justify-center rounded-xl text-lg font-bold ${ORANGE_GRADIENT}`}
        >
          {data.submitLabel}
        </button>
      </div>
    </aside>
  );
}

function FloatingField({
  label,
  required,
  placeholder,
  value,
  onChange,
  type = "text",
  rightIcon,
}: {
  label: string;
  required?: boolean;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  rightIcon?: ReactNode;
}) {
  return (
    <label className="relative block">
      <span className="absolute -top-2 left-3 z-10 inline-flex gap-0.5 bg-white px-1.5 text-xs font-semibold text-[#121826]">
        {label}
        {required && <span className="text-red-500">*</span>}
      </span>
      <span className="relative flex h-11.5 items-center rounded-lg border border-[#D2D5DA] bg-white shadow-[0_2px_2px_rgba(0,0,0,0.05)] focus-within:border-primary-700">
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-slate-900 outline-none placeholder:text-[#6C727F] sm:px-4"
        />
        {rightIcon && <span className="pr-3">{rightIcon}</span>}
      </span>
    </label>
  );
}

function UsFlagIcon() {
  return (
    <svg
      width="20"
      height="14"
      viewBox="0 0 20 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      className="shrink-0 rounded-[1px]"
    >
      <rect width="20" height="14" rx="1" fill="#B22234" />
      <path
        d="M0 1.56h20M0 3.11h20M0 4.67h20M0 6.22h20M0 7.78h20M0 9.33h20M0 10.89h20M0 12.44h20"
        stroke="white"
        strokeWidth="1.05"
      />
      <rect width="8.5" height="7.5" fill="#3C3B6E" />
    </svg>
  );
}
