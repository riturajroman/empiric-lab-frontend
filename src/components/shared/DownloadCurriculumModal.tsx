"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import CountryCodeSelect from "@/components/forms/CountryCodeSelect";
import { useCountryDialCodes } from "@/hooks/useCountryDialCodes";
import { useTurnstile } from "@/hooks/useTurnstile";
import { ApiRequestError } from "@/lib/api";
import { submitLead } from "@/lib/leads";
import { useToast } from "@/components/admin/Toast";

type DownloadCurriculumModalProps = {
  open: boolean;
  onClose: () => void;
  /** Course title for the page this button was clicked on — prefilled & locked. */
  courseTitle: string;
  courseId?: string;
  pdfs?: { id: string; url: string; label: string }[];
};

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

const fieldClass =
  "mt-1.5 h-11 w-full rounded-xl border border-[#D8DEE8] bg-white px-3.5 text-sm text-[#0F172A] outline-none transition placeholder:text-[#94A3B8] focus:border-[#1D349A]";
const labelClass = "block text-sm font-bold text-[#0B1B33]";

/**
 * Lead modal for “Download Curriculum” (glance card + curriculum section).
 * Matches the FREE COURSE GUIDE reference; course is always the current page course.
 */
export default function DownloadCurriculumModal({
  open,
  onClose,
  courseTitle,
  courseId,
  pdfs = [],
}: DownloadCurriculumModalProps) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const isClient = useIsClient();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });
  const {
    countries,
    selectedCountry,
    setSelectedCountry,
    loading,
    dialCode,
  } = useCountryDialCodes("IN");
  const toast = useToast();
  const turnstile = useTurnstile();
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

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

  function handleClose() {
    setForm({ firstName: "", lastName: "", email: "", phone: "" });
    setStatus("idle");
    setErrorMessage("");
    setSuccessMessage("");
    onClose();
  }

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;
    setStatus("submitting");
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const turnstileToken = await turnstile.execute();
      const name = [form.firstName, form.lastName].map((s) => s.trim()).filter(Boolean).join(" ");
      await submitLead({
        source: "BROCHURE_DOWNLOAD",
        name: name || undefined,
        email: form.email || undefined,
        phone: form.phone ? `${dialCode}${form.phone}` : undefined,
        relatedEntityType: courseId ? "Course" : undefined,
        relatedEntityId: courseId,
        payload: {
          variant: "curriculum",
          course: courseTitle,
          courseTitle,
          courseId,
          firstName: form.firstName,
          lastName: form.lastName,
          countryCode: dialCode,
          pdfCount: pdfs.length,
        },
        turnstileToken,
      });
      setStatus("success");
      setSuccessMessage(
        pdfs.length > 0
          ? "Thanks! We’ve emailed the curriculum to your inbox."
          : "Thanks! We’ll send the curriculum shortly.",
      );
      toast.success(
        pdfs.length > 0
          ? "Thanks! We’ve emailed the curriculum to your inbox."
          : "Thanks! We’ll send the curriculum shortly.",
      );
      setForm({ firstName: "", lastName: "", email: "", phone: "" });
    } catch (err) {
      setStatus("error");
      const msg = err instanceof ApiRequestError ? err.message : "Something went wrong. Please try again.";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      turnstile.reset();
    }
  }

  if (!open || !isClient) return null;

  return createPortal(
    <div className="fixed inset-0 z-100 flex items-end justify-center sm:items-center sm:p-4" role="presentation">
      <button
        type="button"
        aria-label="Close dialog backdrop"
        className="absolute inset-0 bg-[#040B16]/55 backdrop-blur-[2px]"
        onClick={handleClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 flex max-h-[min(92vh,720px)] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-[0_28px_80px_rgba(4,11,22,0.35)] sm:rounded-3xl"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={handleClose}
          aria-label="Close"
          className="absolute top-3.5 right-3.5 z-10 inline-flex size-9 cursor-pointer items-center justify-center rounded-full bg-[#0B1B33] text-white transition hover:bg-[#15233A]"
        >
          <X className="size-4.5" strokeWidth={2.5} />
        </button>

        <form
          className="flex min-h-0 flex-col overflow-y-auto px-5 pt-6 pb-5 sm:px-7 sm:pt-7 sm:pb-6"
          onSubmit={handleSubmit}
        >
          <span className="inline-flex w-fit items-center rounded-full bg-[#FFF1E7] px-3 py-1 text-[11px] font-bold tracking-wide text-[#FF6B00] uppercase">
            Free course guide
          </span>

          <h2
            id={titleId}
            className="mt-3 font-heading text-[22px] leading-tight font-bold tracking-tight text-[#001533] sm:text-[24px]"
          >
            Download the curriculum
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
            Review the modules, practical topics, and learning journey before you enroll.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5">
            <div>
              <label htmlFor="curriculum-first-name" className={labelClass}>
                First Name
              </label>
              <input
                id="curriculum-first-name"
                type="text"
                required
                autoComplete="given-name"
                value={form.firstName}
                onChange={(e) => update("firstName", e.target.value)}
                placeholder="Your first name"
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="curriculum-last-name" className={labelClass}>
                Last Name <span className="font-medium text-[#94A3B8]">(optional)</span>
              </label>
              <input
                id="curriculum-last-name"
                type="text"
                autoComplete="family-name"
                value={form.lastName}
                onChange={(e) => update("lastName", e.target.value)}
                placeholder="Optional"
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="curriculum-email" className={labelClass}>
                Email
              </label>
              <input
                id="curriculum-email"
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                placeholder="you@company.com"
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="curriculum-phone" className={labelClass}>
                Phone Number
              </label>
              <div className="mt-1.5 flex h-11 items-center gap-2 rounded-xl border border-[#D8DEE8] bg-white px-2.5 focus-within:border-[#1D349A]">
                <CountryCodeSelect
                  countries={countries}
                  selectedCode={selectedCountry}
                  loading={loading}
                  onSelect={setSelectedCountry}
                />
                <span className="h-5 w-px shrink-0 bg-[#E2E8F0]" aria-hidden />
                <input
                  id="curriculum-phone"
                  type="tel"
                  inputMode="tel"
                  required
                  autoComplete="tel-national"
                  value={form.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  placeholder="98765 43210"
                  className="min-w-0 flex-1 bg-transparent py-2 text-sm text-[#0F172A] outline-none placeholder:text-[#94A3B8]"
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="curriculum-course" className={labelClass}>
                Course
              </label>
              <input
                id="curriculum-course"
                type="text"
                readOnly
                value={courseTitle}
                className={`${fieldClass} cursor-default bg-[#F8FAFC] text-[#334155]`}
              />
            </div>
          </div>

          <p className="mt-3.5 text-xs leading-relaxed text-[#64748B]">
            Your details stay private. We only use them to send the requested course guide.
          </p>

          <button
            type="submit"
            disabled={status === "submitting"}
            className="mt-3 inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-linear-to-r from-[#0B1B33] to-[#1D349A] text-[15px] font-bold text-white shadow-[0_10px_24px_rgba(11,27,51,0.28)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70 sm:h-12"
          >
            {status === "submitting" ? "Submitting…" : "Get the curriculum"}
          </button>

          {status === "error" ? <p className="mt-2 text-xs text-red-600">{errorMessage}</p> : null}
          {status === "success" && successMessage ? (
            <p className="mt-2 text-xs text-green-700">{successMessage}</p>
          ) : null}
          {turnstile.node}
        </form>
      </div>
    </div>,
    document.body,
  );
}
