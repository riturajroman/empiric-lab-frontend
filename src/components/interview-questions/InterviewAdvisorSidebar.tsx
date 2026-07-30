"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Phone } from "lucide-react";
import CountryCodeSelect from "@/components/forms/CountryCodeSelect";
import CouponTicket from "@/components/interview-questions/CouponTicket";
import { useCountryDialCodes } from "@/hooks/useCountryDialCodes";
import { useTurnstile } from "@/hooks/useTurnstile";
import { ApiRequestError } from "@/lib/api";
import { submitLead } from "@/lib/leads";
import { useToast } from "@/components/admin/Toast";
import type { InterviewCoupon } from "@/types/interview-questions";

export type AdvisorSidebarContext = {
  origin: "interview" | "practice-exam";
  resourceTitle?: string;
  resourceId?: string;
};

export default function InterviewAdvisorSidebar({
  coupon,
  context,
}: {
  coupon: InterviewCoupon;
  context?: AdvisorSidebarContext;
}) {
  const toast = useToast();
  const origin = context?.origin ?? "interview";
  const [form, setForm] = useState({ fullName: "", email: "", phone: "" });
  const {
    countries,
    selectedCountry,
    setSelectedCountry,
    loading,
    dialCode,
  } = useCountryDialCodes();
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
      const displaySource =
        origin === "practice-exam"
          ? context?.resourceTitle
            ? `Practice exam · ${context.resourceTitle}`
            : "Practice exam"
          : context?.resourceTitle
            ? `Interview · ${context.resourceTitle}`
            : "Interview guide";
      await submitLead({
        source: "INTERVIEW_ADVISOR",
        name: form.fullName || undefined,
        email: form.email || undefined,
        phone: form.phone ? `${dialCode}${form.phone}` : undefined,
        relatedEntityType: origin === "practice-exam" ? "PracticeExam" : "InterviewGuide",
        relatedEntityId: context?.resourceId,
        payload: {
          page: pathname,
          origin,
          displaySource,
          resourceTitle: context?.resourceTitle,
          resourceId: context?.resourceId,
          countryCode: dialCode,
        },
        turnstileToken,
      });
      setStatus("success");
      setStatusMessage("Thanks! Our advisor will reach out to you shortly.");
      toast.success("Thanks! Our advisor will reach out to you shortly.");
      setForm({ fullName: "", email: "", phone: "" });
    } catch (err) {
      setStatus("error");
      const msg = err instanceof ApiRequestError ? err.message : "Something went wrong. Please try again.";
      setStatusMessage(msg);
      toast.error(msg);
    } finally {
      turnstile.reset();
    }
  }

  return (
    <aside className="flex flex-col gap-5 lg:sticky lg:top-28">
      <div className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-[0_12px_36px_rgba(15,23,42,0.06)] sm:p-6">
        <h3 className="font-heading text-xl font-bold tracking-tight text-[#0B1B33]">
          Want to Know More?
        </h3>

        <form className="mt-6 flex flex-col gap-5" onSubmit={handleSubmit}>
          <FloatingField label="Full Name" required>
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => update("fullName", e.target.value)}
              required
              autoComplete="name"
              placeholder="Full Name"
              className={inputClass}
            />
          </FloatingField>

          <FloatingField label="Email" required>
            <input
              type="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              required
              autoComplete="email"
              placeholder="Email"
              className={inputClass}
            />
          </FloatingField>

          <div className="relative">
            <span className="absolute -top-2 left-3 z-10 inline-flex gap-0.5 bg-white px-1.5 text-xs font-semibold text-[#121826]">
              Phone Number
              <span className="text-red-500">*</span>
            </span>
            <div className="flex h-11.5 items-center gap-2 rounded-lg border border-[#D2D5DA] bg-white px-2.5 shadow-[0_2px_2px_rgba(0,0,0,0.05)] focus-within:border-primary-700 sm:px-3">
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
                inputMode="tel"
                autoComplete="tel-national"
                required
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
                placeholder="Phone Number"
                className="min-w-0 flex-1 bg-transparent py-2 text-sm text-[#121826] outline-none placeholder:text-[#6C727F]"
              />
              <Phone className="size-4.5 shrink-0 text-[#6C727F]" strokeWidth={1.8} />
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-[#64748B]">
            By Signing up, you agree to our{" "}
            <Link href="/terms-conditions" className="font-semibold text-primary-700 hover:underline">
              Terms & Conditions
            </Link>{" "}
            and our{" "}
            <Link href="/privacy-policy" className="font-semibold text-primary-700 hover:underline">
              Privacy and Policy
            </Link>
            .
          </p>

          {turnstile.node}

          <button
            type="submit"
            disabled={status === "submitting"}
            className="inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-xl border-2 border-[#0B1B33] bg-white text-[15px] font-bold text-[#0B1B33] transition hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {status === "submitting" ? "Submitting…" : "Talk to our advisor"}
          </button>
          {statusMessage ? (
            <p className={`text-xs ${status === "error" ? "text-red-600" : "text-green-700"}`}>
              {statusMessage}
            </p>
          ) : null}
        </form>
      </div>

      <CouponTicket coupon={coupon} />
    </aside>
  );
}

function FloatingField({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="relative block">
      <span className="absolute -top-2 left-3 z-10 inline-flex gap-0.5 bg-white px-1.5 text-xs font-semibold text-[#121826]">
        {label}
        {required ? <span className="text-red-500">*</span> : null}
      </span>
      {children}
    </label>
  );
}

const inputClass =
  "h-11.5 w-full rounded-lg border border-[#D2D5DA] bg-white px-3.5 text-sm text-[#121826] shadow-[0_2px_2px_rgba(0,0,0,0.05)] outline-none placeholder:text-[#6C727F] transition focus:border-primary-700";
