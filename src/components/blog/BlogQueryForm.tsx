"use client";

import { useCallback, useState } from "react";
import { usePathname } from "next/navigation";
import { Mail, Phone } from "lucide-react";
import CountryCodeSelect from "@/components/forms/CountryCodeSelect";
import { useCountryDialCodes } from "@/hooks/useCountryDialCodes";
import { useLeadPrefill } from "@/hooks/useLeadPrefill";
import { ApiRequestError } from "@/lib/api";
import { submitLead } from "@/lib/leads";
import { useToast } from "@/components/admin/Toast";
import DpdpConsentCheckbox from "@/components/forms/DpdpConsentCheckbox";
import type { BlogLeadSectionData, GeneralEnquiryContext } from "@/types/blog";

export default function BlogQueryForm({
  data,
  context,
}: {
  data: BlogLeadSectionData["form"];
  context: GeneralEnquiryContext;
}) {
  const toast = useToast();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    message: "",
  });
  const [agreed, setAgreed] = useState(false);
  const [consentError, setConsentError] = useState("");
  const {
    countries,
    selectedCountry,
    setSelectedCountry,
    loading,
    dialCode,
  } = useCountryDialCodes("IN");
  const pathname = usePathname();
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");

  const applyPrefill = useCallback((prefill: { name?: string; email?: string; phone?: string }) => {
    setForm((prev) => {
      const parts = (prefill.name || "").trim().split(/\s+/).filter(Boolean);
      return {
        ...prev,
        firstName: prev.firstName || parts[0] || "",
        lastName: prev.lastName || parts.slice(1).join(" ") || "",
        email: prev.email || prefill.email || "",
        phone: prev.phone || prefill.phone || "",
      };
    });
  }, []);
  useLeadPrefill(applyPrefill);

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
      setStatusMessage(msg);
      toast.error(msg);
      return;
    }
    setStatus("submitting");
    setStatusMessage("");
    try {
      const phoneNational = cleanDigits;
      const originLabel =
        context.origin === "blog"
          ? "Blog"
          : context.origin === "events-gallery"
            ? "Events Gallery"
            : "Course category";
      const displaySource =
        context.origin === "course-category" && context.categoryLabel
          ? `Course category · ${context.categoryLabel}`
          : originLabel;

      await submitLead({
        source: "BLOG_QUERY",
        name: `${form.firstName} ${form.lastName}`.trim() || undefined,
        email: form.email || undefined,
        phone: phoneNational ? `${dialCode}${phoneNational}` : undefined,
        message: form.message || undefined,
        payload: {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          countryCode: dialCode,
          phoneNational,
          origin: context.origin,
          originLabel,
          displaySource,
          categoryLabel: context.categoryLabel || undefined,
          categorySlug: context.categorySlug || undefined,
          page: pathname,
        },
      });
      setStatus("success");
      setStatusMessage("Thanks! Confirmation emailed — we'll be in touch shortly.");
      toast.success("Thanks! Confirmation emailed — we'll be in touch shortly.");
      setForm({ firstName: "", lastName: "", email: "", phone: "", message: "" });
      setAgreed(false);
      setConsentError("");
    } catch (err) {
      setStatus("error");
      setStatusMessage(err instanceof ApiRequestError ? err.message : "Something went wrong. Please try again.");
      toast.error(err instanceof ApiRequestError ? err.message : "Something went wrong. Please try again.");
    }
  }

  return (
    <div className="w-full rounded-3xl bg-white p-5 shadow-[0_20px_50px_rgba(0,0,0,0.28)] sm:p-6 lg:p-7">
      <h3 className="font-heading text-[22px] font-bold tracking-tight text-black sm:text-2xl">
        {data.title || "General Enquiry"}
      </h3>
      {data.subtitle ? (
        <p className="mt-1.5 text-sm leading-relaxed text-[#6C727F]">{data.subtitle}</p>
      ) : null}

      <form className="mt-6 flex flex-col gap-5" onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-3.5">
          <input
            type="text"
            required
            aria-label={data.firstNameLabel || "First name"}
            value={form.firstName}
            onChange={(e) => update("firstName", e.target.value)}
            placeholder="Enter your first name"
            className={inputClass}
          />
          <input
            type="text"
            required
            aria-label={data.lastNameLabel || "Last name"}
            value={form.lastName}
            onChange={(e) => update("lastName", e.target.value)}
            placeholder="Enter your last name"
            className={inputClass}
          />
        </div>

        <div className="relative flex items-center">
          <input
            type="email"
            required
            aria-label={data.emailLabel || "Email"}
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            placeholder="Enter your email id"
            className={`${inputClass} pr-10`}
          />
          <Mail
            className="pointer-events-none absolute top-1/2 right-3 size-4.5 -translate-y-1/2 text-[#6C727F]"
            strokeWidth={1.8}
          />
        </div>

        <div className="flex h-11.5 items-center gap-2 rounded-lg border border-[#D2D5DA] bg-white px-2.5 shadow-[0_2px_2px_rgba(0,0,0,0.05)] focus-within:border-primary-700 sm:gap-2.5 sm:px-3">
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
            aria-label={data.phoneLabel || "Phone number"}
            value={form.phone}
            onChange={(e) => update("phone", e.target.value.replace(/\D/g, "").slice(0, 15))}
            placeholder="Enter your phone number"
            className="min-w-0 flex-1 bg-transparent py-2 text-sm text-[#121826] outline-none placeholder:text-[#6C727F]"
          />
          <Phone className="mr-1 size-4.5 shrink-0 text-[#6C727F]" strokeWidth={1.8} />
        </div>

        <textarea
          required
          rows={3}
          minLength={10}
          aria-label={data.messageLabel || "Message"}
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
          placeholder={data.messageLabel || "Tell us how we can help…"}
          className="min-h-22 w-full resize-y rounded-lg border border-[#D2D5DA] bg-white px-3.5 py-3 text-sm text-[#121826] shadow-[0_2px_2px_rgba(0,0,0,0.05)] outline-none transition placeholder:text-[#6C727F] focus:border-primary-700"
        />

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
          className="brand-gradient mt-1 inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-xl text-base font-bold text-white shadow-[0_6px_18px_rgba(253,51,31,0.28)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70 sm:h-12.5"
        >
          {status === "submitting" ? "Submitting…" : data.submitLabel || "Send Enquiry"}
        </button>
        {statusMessage ? (
          <p className={`text-xs ${status === "error" ? "text-red-600" : "text-green-700"}`}>
            {statusMessage}
          </p>
        ) : null}
      </form>
    </div>
  );
}

const inputClass =
  "h-11.5 w-full rounded-lg border border-[#D2D5DA] bg-white px-3.5 text-sm text-[#121826] shadow-[0_2px_2px_rgba(0,0,0,0.05)] outline-none placeholder:text-[#6C727F] transition focus:border-primary-700";
