"use client";

import { useState } from "react";
import { Check, Copy, BadgePercent } from "lucide-react";
import type { InterviewCoupon } from "@/types/interview-questions";

/**
 * Premium ticket-style coupon — side notches, gloss sweep, pill copy CTA.
 * Designed to sit on a white surface so cutouts blend cleanly.
 */
export default function CouponTicket({ coupon }: { coupon: InterviewCoupon }) {
  const [copied, setCopied] = useState(false);
  const hasCoupon =
    Boolean(coupon.discountLabel?.trim()) ||
    Boolean(coupon.code?.trim()) ||
    Boolean(coupon.expiresLabel?.trim());

  if (!hasCoupon) return null;

  const expiresParts = splitExpires(coupon.expiresLabel);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(coupon.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className="relative"
      style={{ filter: "drop-shadow(0 12px 28px rgba(20, 61, 46, 0.14))" }}
    >
      <div
        className="relative overflow-hidden rounded-[18px] border border-[#1F4D3A]/60"
        style={{
          background:
            "linear-gradient(118deg, #D7EBE0 0%, #E8F4EC 45%, #D5E9DF 100%)",
        }}
      >
        {/* Gloss sweep */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(125deg, transparent 34%, rgba(255,255,255,0.58) 49%, transparent 62%)",
          }}
        />

        {/* Soft depth behind CTA */}
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-4 size-28 -translate-y-1/2 rounded-full bg-white/40 blur-2xl"
        />

        <div className="relative z-10 flex items-center gap-3 px-5 py-4 sm:gap-4 sm:pr-5 sm:pl-6 sm:py-4.5">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-[#1F4D3A]/20 bg-white/55 text-[#143D2E]">
                <BadgePercent className="size-3.5" strokeWidth={2.25} />
              </span>
              <p className="font-heading text-[17px] font-bold tracking-tight text-[#143D2E] sm:text-lg">
                {coupon.discountLabel}
              </p>
            </div>

            <p className="mt-2.5 text-[13px] leading-snug text-[#1A4333] sm:text-sm">
              Coupon Code{" "}
              <span className="font-bold">&apos;{coupon.code}&apos;</span>
            </p>
            <p className="mt-1 text-[13px] leading-snug text-[#1A4333] sm:text-sm">
              {expiresParts.prefix}{" "}
              <span className="font-bold">{expiresParts.value}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => void copyCode()}
            className={`relative z-10 inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_18px_rgba(31,77,58,0.3)] transition duration-200 active:scale-[0.98] ${
              copied ? "bg-[#2F6B52]" : "bg-[#3D7A5C] hover:bg-[#326A4F]"
            }`}
            aria-label={copied ? "Copied" : `Copy code ${coupon.code}`}
          >
            {copied ? (
              <Check className="size-3.5" strokeWidth={2.5} />
            ) : (
              <Copy className="size-3.5" strokeWidth={2.25} />
            )}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>

      {/* Side cutouts — sit above the ticket edge */}
      <span
        aria-hidden
        className="pointer-events-none absolute top-1/2 -left-2.5 z-20 size-5 -translate-y-1/2 rounded-full bg-white"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute top-1/2 -right-2.5 z-20 size-5 -translate-y-1/2 rounded-full bg-white"
      />
    </div>
  );
}

function splitExpires(label: string) {
  const match = label.match(/^(.*?)(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)$/);
  if (match) {
    return { prefix: match[1].trim() || "Coupon Expires", value: match[2] };
  }
  return {
    prefix: "Coupon Expires",
    value: label.replace(/^Coupon Expires\s*/i, ""),
  };
}
