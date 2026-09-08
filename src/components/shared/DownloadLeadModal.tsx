"use client";

import { usePathname } from "next/navigation";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { CloudDownload, Phone, X } from "lucide-react";
import CountryCodeSelect from "@/components/forms/CountryCodeSelect";
import { useCountryDialCodes } from "@/hooks/useCountryDialCodes";
import { ApiRequestError } from "@/lib/api";
import { submitLead } from "@/lib/leads";
import { useToast } from "@/components/admin/Toast";
import DpdpConsentCheckbox from "@/components/forms/DpdpConsentCheckbox";

export type DownloadLeadVariant = "ebook" | "brochure" | "tool";

type DownloadLeadModalProps = {
  open: boolean;
  onClose: () => void;
  variant?: DownloadLeadVariant;
  /** Optional context title shown under the form heading */
  resourceTitle?: string;
  courseId?: string;
  courseTitle?: string;
  /** Reference book or tool id — used to resolve + email PDFs. */
  bookId?: string;
  /** Course brochure / ebook / tool PDFs — emailed after submit. */
  pdfs?: { id: string; url: string; label: string }[];
  /** Fallback PDF URL used when emailing the file (not opened in the browser). */
  downloadUrl?: string | null;
};

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

const COPY: Record<
  DownloadLeadVariant,
  {
    leftLine1: string;
    leftLine2: string;
    formTitle: string;
    submitLabel: string;
  }
> = {
  ebook: {
    leftLine1: "Download the Ultimate",
    leftLine2: "Ebook Now!",
    formTitle: "Request More Information",
    submitLabel: "Download Ebook",
  },
  brochure: {
    leftLine1: "Download the Ultimate",
    leftLine2: "Brochure Now!",
    formTitle: "Get Your Brochure",
    submitLabel: "Email Me the Brochure",
  },
  tool: {
    leftLine1: "Download the Free",
    leftLine2: "Tool & Template Now!",
    formTitle: "Request Free Tool Download",
    submitLabel: "Download Tool",
  },
};

/**
 * Shared lead-capture modal for Download Ebook and Download Brochure flows.
 * All fields are mandatory.
 */
export default function DownloadLeadModal({
  open,
  onClose,
  variant = "ebook",
  resourceTitle,
  courseId,
  courseTitle,
  bookId,
  pdfs = [],
  downloadUrl,
}: DownloadLeadModalProps) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const isClient = useIsClient();
  const copy = COPY[variant];
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const { countries, selectedCountry, setSelectedCountry, loading, dialCode } =
    useCountryDialCodes();
  const pathname = usePathname();
  const toast = useToast();
  const [agreed, setAgreed] = useState(false);
  const [consentError, setConsentError] = useState("");
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  function handleClose() {
    setForm({ name: "", email: "", phone: "" });
    setAgreed(false);
    setConsentError("");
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

  // Show success briefly, then auto-close the popup.
  useEffect(() => {
    if (!open || status !== "success") return;
    const t = window.setTimeout(() => handleClose(), 2500);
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
    if (!agreed) {
      const msg = "Please agree to the data collection terms to proceed.";
      setConsentError(msg);
      toast.error(msg);
      return;
    }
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
      const primaryUrl = downloadUrl || pdfs[0]?.url || undefined;
      const isEbook = variant === "ebook";
      const isTool = variant === "tool";
      await submitLead({
        source: "BROCHURE_DOWNLOAD",
        name: form.name || undefined,
        email: form.email || undefined,
        phone: cleanDigits ? `${dialCode}${cleanDigits}` : undefined,
        relatedEntityType: isTool
          ? bookId
            ? "FreeTool"
            : undefined
          : isEbook
            ? bookId
              ? "ReferenceBook"
              : undefined
            : courseId
              ? "Course"
              : undefined,
        relatedEntityId: isTool || isEbook ? bookId : courseId,
        payload: {
          variant,
          resourceTitle,
          courseTitle: courseTitle || resourceTitle,
          courseId,
          bookId,
          toolId: isTool ? bookId : undefined,
          toolTitle: isTool ? resourceTitle : undefined,
          ebookTitle: isEbook ? resourceTitle : undefined,
          page: pathname,
          downloadUrl: primaryUrl,
          pdfs: pdfs.map((p) => ({ url: p.url, label: p.label })),
          pdfCount: pdfs.length,
          countryCode: dialCode,
        },
      });
      const hasFile = pdfs.length > 0 || Boolean(primaryUrl);
      const msg = isTool
        ? hasFile
          ? "Thanks! We’ve emailed the tool to your inbox."
          : "Thanks! We’ll send the tool shortly."
        : isEbook
          ? hasFile
            ? "Thanks! We’ve emailed the ebook to your inbox."
            : "Thanks! We’ll send the ebook shortly."
          : hasFile
            ? "Thanks! We’ve emailed the brochure to your inbox."
            : "Thanks! We’ll send the brochure shortly.";
      setStatus("success");
      setSuccessMessage(msg);
      toast.success(msg);
      setForm({ name: "", email: "", phone: "" });
    } catch (err) {
      setStatus("error");
      const msg =
        err instanceof ApiRequestError
          ? err.message
          : "Something went wrong. Please try again.";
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

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 flex w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-[0_40px_100px_rgba(4,11,22,0.5)] sm:max-h-[min(560px,90dvh)] sm:rounded-3xl"
      >
        <div className="grid max-h-[min(92dvh,720px)] grid-cols-1 overflow-y-auto sm:max-h-[min(560px,90dvh)] lg:grid-cols-2 lg:overflow-hidden">
          {/* Left promo — compact on mobile, full panel on desktop */}
          <div
            className="relative flex flex-col items-center justify-center px-6 py-6 text-center sm:py-8 lg:px-10 lg:py-12"
            style={{
              backgroundImage:
                "radial-gradient(circle at 50% 42%, rgba(255,255,255,0.12) 0%, transparent 42%), radial-gradient(circle at 50% 42%, rgba(255,255,255,0.06) 0%, transparent 58%), linear-gradient(160deg, #00438E 0%, #0B1F3F 55%, #071526 100%)",
            }}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  "repeating-radial-gradient(circle at 50% 42%, transparent 0, transparent 28px, rgba(255,255,255,0.06) 28px, rgba(255,255,255,0.06) 29px)",
              }}
            />

            <div className="relative">
              <p className="font-heading text-xl leading-tight font-bold text-white sm:text-2xl lg:text-[28px] xl:text-[32px]">
                {copy.leftLine1}
              </p>
              <p className="mt-0.5 font-heading text-2xl leading-tight font-bold text-secondary-700 sm:text-[28px] lg:text-[32px] xl:text-[36px]">
                {copy.leftLine2}
              </p>

              <svg
                aria-hidden
                viewBox="0 0 120 80"
                className="mx-auto mt-2 hidden h-14 w-20 text-white/85 lg:mt-4 lg:block lg:h-16 lg:w-24"
                fill="none"
              >
                <path
                  d="M20 18C48 8 78 12 96 34"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M86 28l12 8-14 4"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              <div className="mx-auto mt-3 inline-flex size-14 items-center justify-center rounded-full bg-secondary-700 shadow-[0_12px_28px_rgba(234,78,26,0.4)] lg:mt-2 lg:size-20 lg:shadow-[0_16px_40px_rgba(234,78,26,0.45)]">
                <CloudDownload
                  className="size-7 text-white lg:size-9"
                  strokeWidth={2}
                />
              </div>
            </div>
          </div>

          {/* Right form */}
          <div className="relative flex flex-col bg-white">
            <div className="flex items-start justify-between gap-3 px-5 pt-5 sm:px-7 sm:pt-6">
              <div className="min-w-0 flex-1 pr-2">
                <h2
                  id={titleId}
                  className="font-heading text-xl font-bold tracking-tight text-[#0B1B33] sm:text-[22px]"
                >
                  {copy.formTitle}
                </h2>
                {resourceTitle ? (
                  <p className="mt-1 text-sm leading-snug text-[#64748B]">
                    {resourceTitle}
                  </p>
                ) : null}
              </div>

              <button
                ref={closeRef}
                type="button"
                onClick={handleClose}
                aria-label="Close"
                className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E8EEF5] bg-white text-[#0B1B33] shadow-[0_4px_14px_rgba(15,23,42,0.08)] transition hover:bg-[#F8FAFC]"
              >
                <X className="size-5" strokeWidth={2.5} />
              </button>
            </div>

            <form className="flex flex-1 flex-col" onSubmit={handleSubmit}>
              <div className="flex flex-col gap-3.5 px-5 pt-5 pb-5 sm:gap-4 sm:px-7 sm:pt-5 sm:pb-6">
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder="Enter your name"
                  autoComplete="name"
                  className={inputClass}
                />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  placeholder="Enter your email id"
                  autoComplete="email"
                  className={inputClass}
                />

                <div className="flex h-12 items-center gap-2 rounded-xl border border-[#0B1B33]/70 bg-white px-2.5 focus-within:border-primary-700 sm:px-3">
                  <input type="hidden" name="countryCode" value={dialCode} />
                  <CountryCodeSelect
                    countries={countries}
                    selectedCode={selectedCountry}
                    loading={loading}
                    onSelect={setSelectedCountry}
                  />
                  <span
                    className="h-5 w-px shrink-0 bg-[#D2D5DA]"
                    aria-hidden
                  />
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    pattern="[0-9]{7,15}"
                    minLength={7}
                    maxLength={15}
                    autoComplete="tel-national"
                    value={form.phone}
                    onChange={(e) =>
                      update(
                        "phone",
                        e.target.value.replace(/\D/g, "").slice(0, 15),
                      )
                    }
                    placeholder="Enter your phone number"
                    className="min-w-0 flex-1 bg-transparent py-2 text-sm text-[#0F172A] outline-none placeholder:text-[#94A3B8]"
                  />
                  <Phone
                    className="size-4 shrink-0 text-[#94A3B8]"
                    strokeWidth={1.8}
                  />
                </div>
              </div>

              <div className="mt-auto border-t border-[#E8EEF5] bg-[#F4F8FD] px-5 py-4 sm:px-7 sm:py-5">
                <DpdpConsentCheckbox
                  checked={agreed}
                  onChange={(val) => {
                    setAgreed(val);
                    if (val) setConsentError("");
                  }}
                  error={consentError}
                />
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="brand-gradient mt-3 inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-xl text-[15px] font-bold text-white shadow-[0_10px_24px_rgba(253,51,31,0.28)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70 sm:mt-4"
                >
                  {status === "submitting" ? "Submitting…" : copy.submitLabel}
                </button>
                {status === "error" ? (
                  <p className="mt-2 text-xs text-red-600">{errorMessage}</p>
                ) : null}
                {status === "success" && successMessage ? (
                  <p className="mt-2 text-xs text-green-700">
                    {successMessage}
                  </p>
                ) : null}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

const inputClass =
  "h-12 w-full rounded-xl border border-[#0B1B33]/70 bg-white px-4 text-sm text-[#0F172A] outline-none placeholder:text-[#94A3B8] transition focus:border-primary-700";
