"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Phone, Tag, X } from "lucide-react";
import CountryCodeSelect from "@/components/forms/CountryCodeSelect";
import { useCountryDialCodes } from "@/hooks/useCountryDialCodes";
import { ApiRequestError } from "@/lib/api";
import { saveClaimedCouponCode } from "@/lib/checkout-cart";
import { submitLead } from "@/lib/leads";
import type { SiteCoupon } from "@/lib/site-coupon";
import { useToast } from "@/components/admin/Toast";

type ClaimOfferLeadModalProps = {
  open: boolean;
  onClose: () => void;
  coupon: SiteCoupon;
};

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

/**
 * Top-bar “Claim offer” lead capture — same pattern as brochure modal.
 * On success the backend emails the active coupon code; modal auto-closes.
 */
export default function ClaimOfferLeadModal({ open, onClose, coupon }: ClaimOfferLeadModalProps) {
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
        source: "BROCHURE_DOWNLOAD",
        name: form.name || undefined,
        email: form.email || undefined,
        phone: cleanDigits ? `${dialCode}${cleanDigits}` : undefined,
        payload: {
          variant: "coupon",
          couponCode: coupon.code,
          discountLabel: coupon.discountLabel,
          discountPercent: coupon.discountPercent,
          headline: coupon.headline,
          page: pathname,
          countryCode: dialCode,
        },
      });
      saveClaimedCouponCode(coupon.code);
      const msg = "Thanks! We’ve emailed your coupon code to your inbox.";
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

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 flex w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-[0_40px_100px_rgba(4,11,22,0.5)] sm:max-h-[min(560px,90dvh)] sm:rounded-3xl"
      >
        <div className="grid max-h-[min(92dvh,720px)] grid-cols-1 overflow-y-auto sm:max-h-[min(560px,90dvh)] lg:grid-cols-2 lg:overflow-hidden">
          <div
            className="relative flex flex-col items-center justify-center px-6 py-6 text-center sm:py-8 lg:px-10 lg:py-12"
            style={{
              backgroundImage:
                "radial-gradient(circle at 50% 42%, rgba(255,255,255,0.12) 0%, transparent 42%), radial-gradient(circle at 50% 42%, rgba(255,255,255,0.06) 0%, transparent 58%), linear-gradient(160deg, #00438E 0%, #0B1F3F 55%, #071526 100%)",
            }}
          >
            <div className="relative">
              <p className="font-heading text-xl leading-tight font-bold text-white sm:text-2xl lg:text-[28px] xl:text-[32px]">
                Claim Your
              </p>
              <p className="mt-0.5 font-heading text-2xl leading-tight font-bold text-secondary-700 sm:text-[28px] lg:text-[32px] xl:text-[36px]">
                Exclusive Offer!
              </p>
              {coupon.discountLabel ? (
                <p className="mt-3 text-sm font-semibold text-white/85 sm:text-base">{coupon.discountLabel}</p>
              ) : null}
              <div className="mx-auto mt-4 inline-flex size-14 items-center justify-center rounded-full bg-secondary-700 shadow-[0_12px_28px_rgba(234,78,26,0.4)] lg:mt-5 lg:size-20">
                <Tag className="size-7 text-white lg:size-9" strokeWidth={2} />
              </div>
            </div>
          </div>

          <div className="relative flex flex-col bg-white">
            <div className="flex items-start justify-between gap-3 px-5 pt-5 sm:px-7 sm:pt-6">
              <div className="min-w-0 flex-1 pr-2">
                <h2
                  id={titleId}
                  className="font-heading text-xl font-bold tracking-tight text-[#0B1B33] sm:text-[22px]"
                >
                  Get Your Coupon Code
                </h2>
                <p className="mt-1 text-sm leading-snug text-[#64748B]">
                  Share your details and we’ll email you the code to unlock this offer.
                </p>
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
              </div>

              <div className="mt-auto border-t border-[#E8EEF5] bg-[#F4F8FD] px-5 py-4 sm:px-7 sm:py-5">
                <p className="text-[11px] leading-relaxed text-[#64748B]">
                  By Signing up, you agree to our{" "}
                  <Link
                    href="/terms-conditions"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#0B1B33] underline"
                  >
                    Terms & Conditions
                  </Link>{" "}
                  and our{" "}
                  <Link
                    href="/privacy-policy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#0B1B33] underline"
                  >
                    Privacy and Policy
                  </Link>
                  .
                </p>
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="brand-gradient mt-3 inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-xl text-[15px] font-bold text-white shadow-[0_10px_24px_rgba(253,51,31,0.28)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70 sm:mt-4"
                >
                  {status === "submitting" ? "Submitting…" : "Email Me the Coupon"}
                </button>
                {status === "error" && errorMessage ? (
                  <div className="mt-2.5 rounded-lg border border-red-200 bg-red-50 p-2.5 text-center text-xs font-medium text-red-700">
                    {errorMessage}
                  </div>
                ) : null}
                {status === "success" && successMessage ? (
                  <div className="mt-2.5 rounded-lg border border-green-200 bg-green-50 p-2.5 text-center text-xs font-medium text-green-700">
                    {successMessage}
                  </div>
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
