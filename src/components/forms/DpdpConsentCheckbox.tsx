"use client";

import { useId } from "react";
import Link from "next/link";

export type DpdpConsentCheckboxProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string;
  hasError?: boolean;
  id?: string;
  name?: string;
  className?: string;
  variant?: "default" | "dark" | "navy" | "compact";
  required?: boolean;
};

export function DpdpConsentCheckbox({
  checked,
  onChange,
  error,
  hasError,
  id: customId,
  name = "dpdpConsent",
  className = "",
  variant = "default",
  required = true,
}: DpdpConsentCheckboxProps) {
  const generatedId = useId();
  const inputId = customId || `dpdp-consent-${generatedId}`;
  const errorId = `${inputId}-error`;

  const isDark = variant === "dark" || variant === "navy";
  const isInvalid = Boolean(error || hasError);

  const textColor = isDark ? "text-slate-300" : "text-[#475569]";
  const linkColor = isDark
    ? "text-white underline hover:text-sky-300"
    : "text-primary-700 font-medium underline underline-offset-2 hover:text-primary-800";
  const checkboxBorder = isInvalid
    ? "border-red-500 ring-1 ring-red-500"
    : isDark
      ? "border-slate-400 bg-slate-800 text-primary-600 focus:ring-primary-500"
      : "border-[#94A3B8] bg-white text-primary-700 focus:ring-primary-700/25";

  return (
    <div className={`w-full ${className}`}>
      <label
        htmlFor={inputId}
        className="group flex cursor-pointer items-start gap-2.5 select-none text-left"
      >
        <div className="pt-0.5 shrink-0">
          <input
            id={inputId}
            name={name}
            type="checkbox"
            required={required}
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className={`size-4 cursor-pointer rounded transition accent-primary-700 focus:outline-none focus:ring-2 ${checkboxBorder}`}
          />
        </div>
        <span className={`text-xs leading-relaxed ${textColor}`}>
          I agree to the collection and processing of my personal data in
          accordance with the DPDP Act, 2023,{" "}
          <Link
            href="/privacy-policy"
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className={linkColor}
          >
            Privacy Policy
          </Link>
          , and{" "}
          <Link
            href="/terms-conditions"
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className={linkColor}
          >
            Terms & Conditions
          </Link>
          .
        </span>
      </label>
      {error ? (
        <p id={errorId} className="mt-1 text-[11px] font-medium text-red-600">
          {error}
        </p>
      ) : hasError ? (
        <p id={errorId} className="mt-1 text-[11px] font-medium text-red-600">
          Please agree to the DPDP terms to proceed.
        </p>
      ) : null}
    </div>
  );
}

export default DpdpConsentCheckbox;
