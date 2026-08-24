"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Phone, X } from "lucide-react";
import CountryCodeSelect from "@/components/forms/CountryCodeSelect";
import { useCountryDialCodes } from "@/hooks/useCountryDialCodes";
import { ApiRequestError } from "@/lib/api";
import { submitLead } from "@/lib/leads";
import { useToast } from "@/components/admin/Toast";

type PracticeTestLeadModalProps = {
  open: boolean;
  onClose: () => void;
  courseTitle: string;
  courseId?: string;
  /** Button label from CMS (e.g. “Open Mock Test Portal”). */
  submitLabel?: string;
};

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

/**
 * Practice Test / mock exam lead capture on the course inner page.
 * Stores as INTERVIEW_ADVISOR + origin practice-exam (same pipeline as practice exams).
 */
export default function PracticeTestLeadModal({
  open,
  onClose,
  courseTitle,
  courseId,
  submitLabel = "Open Mock Test Portal",
}: PracticeTestLeadModalProps) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const isClient = useIsClient();
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const {
    countries,
    selectedCountry,
    setSelectedCountry,
    loading,
    dialCode,
  } = useCountryDialCodes();
  const pathname = usePathname();
  const toast = useToast();
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const courseLabel = courseTitle.trim() || "this course";

  function handleClose() {
    setForm({ name: "", email: "", phone: "" });
    setStatus("idle");
    setErrorMessage("");
    setSuccessMessage("");
    onClose();
  }

  useEffect(() => {
    if (!open) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open || status !== "success") return;
    const t = window.setTimeout(() => handleClose(), 2800);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, status]);

  if (!open || !isClient) return null;

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;
    const cleanDigits = form.phone.replace(/\D/g, "");
    if (form.phone && (cleanDigits.length < 7 || cleanDigits.length > 15)) {
      const msg = "Please enter a valid phone number (7 to 15 digits)";
      setStatus("error");
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }
    setStatus("submitting");
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await submitLead({
        source: "INTERVIEW_ADVISOR",
        name: form.name || undefined,
        email: form.email || undefined,
        phone: cleanDigits ? `${dialCode}${cleanDigits}` : undefined,
        relatedEntityType: courseId ? "Course" : undefined,
        relatedEntityId: courseId,
        payload: {
          origin: "practice-exam",
          displaySource: "Practice test / Mock exam",
          courseTitle: courseLabel,
          courseId,
          resourceTitle: courseLabel,
          title: courseLabel,
          page: pathname,
          countryCode: dialCode,
        },
      });
      const msg = `Thank you for mock test enrollment for ${courseLabel}. Our team will contact you shortly.`;
      setStatus("success");
      setSuccessMessage(msg);
      toast.success(msg);
      setForm({ name: "", email: "", phone: "" });
    } catch (err) {
      setStatus("error");
      const msg = err instanceof ApiRequestError ? err.message : "Something went wrong. Please try again.";
      setErrorMessage(msg);
      toast.error(msg);
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-100 flex items-end justify-center sm:items-center sm:p-4"
      role="presentation"
    >
      <button
        type="button"
        aria-label="Close dialog backdrop"
        className="absolute inset-0 bg-[#040B16]/72 backdrop-blur-[3px]"
        onClick={handleClose}
      />

      {/*
        Stacked fields below xl (incl. small laptops). Side-by-side name/email only at xl+.
        Wider modal on large desktops; compact padding/type overall.
      */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-t-3xl bg-white shadow-[0_40px_100px_rgba(4,11,22,0.5)] sm:rounded-3xl xl:max-w-2xl"
      >
        <div className="max-h-[min(92dvh,640px)] overflow-y-auto px-5 py-5 sm:px-6 sm:py-5 xl:px-8 xl:py-6">
          <div className="flex items-start justify-between gap-3">
            <span className="inline-flex rounded-full bg-[#FFF4E5] px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#B45309] uppercase sm:text-[11px]">
              Free mock exam access
            </span>
            <button
              ref={closeRef}
              type="button"
              onClick={handleClose}
              aria-label="Close"
              className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#0B1B33] transition hover:bg-[#F1F5F9]"
            >
              <X className="size-4.5" strokeWidth={2.5} />
            </button>
          </div>

          <h2
            id={titleId}
            className="mt-3 font-heading text-xl font-bold tracking-tight text-[#0B1B33] sm:text-2xl"
          >
            Start your practice test
          </h2>
          <p className="mt-1.5 text-[13px] leading-relaxed text-[#64748B] sm:text-sm">
            Enter your details once to unlock the mock exam portal for{" "}
            <span className="font-semibold text-[#0B1B33]">{courseLabel}</span>.
          </p>

          <form className="mt-4 flex flex-col gap-3 sm:mt-5 sm:gap-3.5" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 gap-3 xl:grid-cols-2 xl:gap-4">
              <label className="block min-w-0">
                <span className="mb-1 block text-[13px] font-semibold text-[#0B1B33]">Full Name</span>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  className={inputClass}
                />
              </label>

              <label className="block min-w-0">
                <span className="mb-1 block text-[13px] font-semibold text-[#0B1B33]">Email</span>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  placeholder="Enter your email id"
                  autoComplete="email"
                  className={inputClass}
                />
              </label>
            </div>

            <label className="block min-w-0">
              <span className="mb-1 block text-[13px] font-semibold text-[#0B1B33]">Phone Number</span>
              <div className="flex h-11 items-center gap-2 rounded-xl border border-[#0B1B33]/70 bg-white px-2.5 focus-within:border-primary-700 sm:h-12 sm:px-3">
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
                  inputMode="numeric"
                  required
                  pattern="[0-9]{7,15}"
                  minLength={7}
                  maxLength={15}
                  autoComplete="tel-national"
                  value={form.phone}
                  onChange={(e) => update("phone", e.target.value.replace(/\D/g, "").slice(0, 15))}
                  placeholder="Enter your phone number"
                  className="min-w-0 flex-1 bg-transparent py-2 text-sm text-[#0F172A] outline-none placeholder:text-[#94A3B8]"
                />
                <Phone className="size-4 shrink-0 text-[#94A3B8]" strokeWidth={1.8} />
              </div>
            </label>

            <p className="text-[11px] leading-relaxed text-[#64748B]">
              By continuing, you agree to EmpiricLab&apos;s{" "}
              <Link
                href="/terms-conditions"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-secondary-700 underline underline-offset-2"
              >
                Terms & Conditions
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-secondary-700 underline underline-offset-2"
              >
                Privacy Policy
              </Link>
              .
            </p>

            <button
              type="submit"
              disabled={status === "submitting"}
              className="brand-gradient inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-xl text-sm font-bold text-white shadow-[0_10px_24px_rgba(253,51,31,0.28)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70 sm:h-12 sm:text-[15px]"
            >
              {status === "submitting" ? "Submitting…" : submitLabel}
            </button>

            {status === "error" ? <p className="text-xs text-red-600">{errorMessage}</p> : null}
            {status === "success" && successMessage ? (
              <p className="text-xs text-green-700">{successMessage}</p>
            ) : null}
          </form>
        </div>
      </div>
    </div>,
    document.body,
  );
}

const inputClass =
  "h-11 w-full rounded-xl border border-[#0B1B33]/70 bg-white px-3.5 text-sm text-[#0F172A] outline-none placeholder:text-[#94A3B8] transition focus:border-primary-700 sm:h-12 sm:px-4";
