"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Phone } from "lucide-react";
import CountryCodeSelect from "@/components/forms/CountryCodeSelect";
import { useCountryDialCodes } from "@/hooks/useCountryDialCodes";
import { ApiRequestError } from "@/lib/api";
import { submitLead } from "@/lib/leads";
import { useToast } from "@/components/admin/Toast";

export type InterviewAdvisorContext = {
  origin: "interview" | "practice-exam" | string;
  resourceTitle?: string;
  resourceId?: string;
};

export default function InterviewAdvisorSidebar({
  context,
}: {
  context?: InterviewAdvisorContext;
} = {}) {
  const toast = useToast();
  const pathname = usePathname();
  const [form, setForm] = useState({ fullName: "", email: "", phone: "" });
  const {
    countries,
    selectedCountry,
    setSelectedCountry,
    loading,
    dialCode,
  } = useCountryDialCodes("IN");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");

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
      setStatusMessage(msg);
      toast.error(msg);
      return;
    }
    setStatus("submitting");
    setStatusMessage("");
    try {
      await submitLead({
        source: "INTERVIEW_ADVISOR",
        name: form.fullName || undefined,
        email: form.email || undefined,
        phone: cleanDigits ? `${dialCode}${cleanDigits}` : undefined,
        relatedEntityId: context?.resourceId,
        payload: {
          countryCode: dialCode,
          origin: context?.origin || "interview",
          resourceTitle: context?.resourceTitle,
          resourceId: context?.resourceId,
          page: pathname,
        },
      });
      setStatus("success");
      setStatusMessage("Thanks! Our advisor will reach out shortly.");
      toast.success("Thanks! Our advisor will reach out shortly.");
      setForm({ fullName: "", email: "", phone: "" });
    } catch (err) {
      setStatus("error");
      const msg = err instanceof ApiRequestError ? err.message : "Something went wrong. Please try again.";
      setStatusMessage(msg);
      toast.error(msg);
    }
  }

  return (
    <aside className="flex flex-col gap-5 lg:sticky lg:top-28">
      <div className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-[0_12px_36px_rgba(15,23,42,0.06)] sm:p-6">
        <h3 className="font-heading text-xl font-bold tracking-tight text-[#0B1B33]">
          Want to Know More?
        </h3>

        <form className="mt-6 flex flex-col gap-5" onSubmit={handleSubmit}>
          <input
            type="text"
            value={form.fullName}
            onChange={(e) => update("fullName", e.target.value)}
            required
            autoComplete="name"
            aria-label="Full name"
            placeholder="Enter your full name"
            className={inputClass}
          />

          <input
            type="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            required
            autoComplete="email"
            aria-label="Email"
            placeholder="Enter your email id"
            className={inputClass}
          />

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
              inputMode="numeric"
              autoComplete="tel-national"
              required
              pattern="[0-9]{7,15}"
              minLength={7}
              maxLength={15}
              aria-label="Phone number"
              value={form.phone}
              onChange={(e) => update("phone", e.target.value.replace(/\D/g, "").slice(0, 15))}
              placeholder="Enter your phone number"
              className="min-w-0 flex-1 bg-transparent py-2 text-sm text-[#121826] outline-none placeholder:text-[#6C727F]"
            />
            <Phone className="size-4.5 shrink-0 text-[#6C727F]" strokeWidth={1.8} />
          </div>

          <p className="text-[11px] leading-relaxed text-[#64748B]">
            By Signing up, you agree to our{" "}
            <Link
              href="/terms-conditions"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary-700 hover:underline"
            >
              Terms & Conditions
            </Link>{" "}
            and our{" "}
            <Link
              href="/privacy-policy"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary-700 hover:underline"
            >
              Privacy and Policy
            </Link>
            .
          </p>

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
    </aside>
  );
}

const inputClass =
  "h-11.5 w-full rounded-lg border border-[#D2D5DA] bg-white px-3.5 text-sm text-[#121826] shadow-[0_2px_2px_rgba(0,0,0,0.05)] outline-none placeholder:text-[#6C727F] transition focus:border-primary-700";
