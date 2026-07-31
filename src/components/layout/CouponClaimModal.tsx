"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, Tag, X } from "lucide-react";
import { formatCouponExpiry, type SiteCoupon } from "@/lib/site-coupon";
import { saveClaimedCouponCode } from "@/lib/checkout-cart";

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export default function CouponClaimModal({
  open,
  coupon,
  onClose,
}: {
  open: boolean;
  coupon: SiteCoupon;
  onClose: () => void;
}) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const isClient = useIsClient();
  const [copied, setCopied] = useState(false);
  const expiryLabel = formatCouponExpiry(coupon.expiresAt);

  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

  useEffect(() => {
    if (!open) setCopied(false);
    else saveClaimedCouponCode(coupon.code);
  }, [open, coupon.code]);

  if (!open || !isClient) return null;

  async function copyCode() {
    try {
      saveClaimedCouponCode(coupon.code);
      await navigator.clipboard.writeText(coupon.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      saveClaimedCouponCode(coupon.code);
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-120 flex items-end justify-center sm:items-center sm:p-4" role="presentation">
      <button type="button" aria-label="Close" className="absolute inset-0 cursor-pointer bg-[#040B16]/70 backdrop-blur-[2px]" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 w-full max-w-md overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="min-w-0">
            <p className="text-xs font-bold tracking-[0.14em] text-secondary-700 uppercase">Your offer</p>
            <h2 id={titleId} className="mt-1 font-heading text-lg font-bold text-[#0B1B33]">
              {coupon.discountLabel || "Coupon unlocked"}
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="px-5 py-5">
          <p className="text-sm leading-relaxed text-slate-600">
            {coupon.headline}
            {coupon.message ? ` — ${coupon.message}` : ""}
          </p>

          <div className="mt-5 rounded-xl border border-dashed border-primary-700/30 bg-[#F4F8FD] px-4 py-4 text-center">
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Coupon code</p>
            <p className="mt-1 font-heading text-2xl font-bold tracking-wide text-primary-700">{coupon.code}</p>
            {expiryLabel ? (
              <p className="mt-2 text-xs text-slate-500">Valid until {expiryLabel}</p>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => void copyCode()}
            className="mt-4 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-secondary-700 text-sm font-bold text-white transition hover:brightness-105"
          >
            {copied ? (
              <>
                <Check className="size-4" /> Copied
              </>
            ) : (
              <>
                <Copy className="size-4" /> Copy code
              </>
            )}
          </button>

          <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-slate-500">
            <Tag className="mt-0.5 size-3.5 shrink-0 text-secondary-700" />
            Apply this code at checkout on any eligible course. Share it only with yourself — it may be limited.
          </p>
        </div>
      </div>
    </div>,
    document.body,
  );
}
