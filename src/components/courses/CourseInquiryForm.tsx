"use client";

import { useCallback, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Mail, Phone } from "lucide-react";
import CountryCodeSelect from "@/components/forms/CountryCodeSelect";
import { useCountryDialCodes } from "@/hooks/useCountryDialCodes";
import { useLeadPrefill } from "@/hooks/useLeadPrefill";
import { ApiRequestError } from "@/lib/api";
import { submitLead } from "@/lib/leads";
import { useToast } from "@/components/admin/Toast";
import DpdpConsentCheckbox from "@/components/forms/DpdpConsentCheckbox";
import type { CourseInquiryFormData } from "@/types/courses";
import { ORANGE_GRADIENT } from "./courseBodyStyles";

const inputShell =
  "relative flex h-10.5 items-center rounded-lg border border-[#D2D5DA] bg-white shadow-[0_2px_2px_rgba(0,0,0,0.05)] focus-within:border-primary-700";
const inputClass =
  "h-full min-w-0 flex-1 bg-transparent px-2.5 text-sm text-slate-900 outline-none placeholder:text-[#6C727F] sm:px-3";

export type CourseInquiryContext = {
  origin: "course" | "blog-post" | "event";
  /** Course title when on a course page */
  courseTitle?: string;
  courseId?: string;
  categorySlug?: string;
  categoryLabel?: string;
  /** Blog post title when on an inner blog page */
  blogTitle?: string;
  blogSlug?: string;
  /** Event title when on an inner event page */
  eventTitle?: string;
  eventSlug?: string;
};

export default function CourseInquiryForm({
  data,
  context,
}: {
  data: CourseInquiryFormData;
  context: CourseInquiryContext;
}) {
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
  const toast = useToast();
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");

  const applyPrefill = useCallback((prefill: { name?: string; email?: string; phone?: string }) => {
    setForm((prev) => {
      const parts = (prefill.name || "").trim().split(/\s+/).filter(Boolean);
      const firstName = prev.firstName || parts[0] || "";
      const lastName = prev.lastName || parts.slice(1).join(" ") || "";
      return {
        ...prev,
        firstName,
        lastName,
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
        context.origin === "course"
          ? "Course page"
          : context.origin === "event"
            ? "Event page"
            : "Blog post";
      const displaySource =
        context.origin === "course"
          ? context.courseTitle
            ? `Course · ${context.courseTitle}`
            : "Course page"
          : context.origin === "event"
            ? context.eventTitle
              ? `Event · ${context.eventTitle}`
              : "Event page"
            : context.blogTitle
              ? `Blog · ${context.blogTitle}`
              : "Blog post";

      await submitLead({
        source: "COURSE_INQUIRY",
        name: `${form.firstName} ${form.lastName}`.trim() || undefined,
        email: form.email || undefined,
        phone: phoneNational ? `${dialCode}${phoneNational}` : undefined,
        message: form.message || undefined,
        relatedEntityType:
          context.origin === "course" && context.courseId
            ? "Course"
            : context.origin === "blog-post"
              ? "BlogPost"
              : context.origin === "event"
                ? "EventItem"
                : undefined,
        relatedEntityId:
          context.origin === "course"
            ? context.courseId
            : context.origin === "blog-post"
              ? context.blogSlug
              : context.origin === "event"
                ? context.eventSlug
                : undefined,
        payload: {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          countryCode: dialCode,
          phoneNational,
          origin: context.origin,
          originLabel,
          displaySource,
          courseTitle: context.courseTitle,
          courseId: context.courseId,
          categorySlug: context.categorySlug,
          categoryLabel: context.categoryLabel,
          blogTitle: context.blogTitle,
          blogSlug: context.blogSlug,
          eventTitle: context.eventTitle,
          eventSlug: context.eventSlug,
          page: pathname,
        },
      });
      setStatus("success");
      setStatusMessage("Thanks! Confirmation emailed — our team will reach out shortly.");
      toast.success("Thanks! Confirmation emailed — our team will reach out shortly.");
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
    <aside
      className="rounded-2xl"
      style={{
        backgroundImage: "linear-gradient(180deg, #FFFFFF 0%, #C2DCFF 54.33%)",
      }}
    >
      <div className="px-4 pt-5 pb-4 sm:px-5">
        <h3 className="font-heading text-base font-bold text-black">
          {data.title || "Request More Information"}
        </h3>

        <form className="mt-4 flex flex-col gap-3" onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-2.5">
            <InputField
              placeholder="Enter your first name"
              value={form.firstName}
              onChange={(v) => update("firstName", v)}
              autoComplete="given-name"
              required
            />
            <InputField
              placeholder="Enter your last name"
              value={form.lastName}
              onChange={(v) => update("lastName", v)}
              autoComplete="family-name"
              required
            />
          </div>

          <InputField
            type="email"
            placeholder="Enter your email id"
            value={form.email}
            onChange={(v) => update("email", v)}
            autoComplete="email"
            required
            rightIcon={<Mail className="size-4 text-[#6C727F]" strokeWidth={1.8} />}
          />

          <div className={`${inputShell} gap-2 px-2 sm:px-2.5`}>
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
              value={form.phone}
              onChange={(e) => update("phone", e.target.value.replace(/\D/g, "").slice(0, 15))}
              placeholder="Enter your phone number"
              autoComplete="tel-national"
              className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-[#6C727F]"
            />
            <Phone className="size-4 shrink-0 text-[#6C727F]" strokeWidth={1.8} />
          </div>

          <textarea
            rows={3}
            required
            minLength={10}
            value={form.message}
            onChange={(e) => update("message", e.target.value)}
            placeholder={
              data.messagePlaceholder || data.messageLabel || "Tell us about your learning goals"
            }
            className="min-h-22 w-full resize-none rounded-lg border border-[#D2D5DA] bg-white px-3 py-2.5 text-sm text-slate-900 shadow-[0_2px_2px_rgba(0,0,0,0.05)] outline-none placeholder:text-[#6C727F] focus:border-primary-700"
          />

          <DpdpConsentCheckbox
            checked={agreed}
            onChange={(val) => {
              setAgreed(val);
              if (val) setConsentError("");
            }}
            error={consentError}
            className="pt-0.5"
          />

          <button
            type="submit"
            disabled={status === "submitting"}
            className={`inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-xl text-[15px] font-bold disabled:cursor-not-allowed disabled:opacity-70 sm:h-12 ${ORANGE_GRADIENT}`}
          >
            {status === "submitting"
              ? "Submitting…"
              : data.submitLabel && !data.submitLabel.toLowerCase().includes("advisor")
                ? data.submitLabel
                : "Request Information"}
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

function InputField({
  placeholder,
  value,
  onChange,
  type = "text",
  autoComplete,
  rightIcon,
  required,
}: {
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  autoComplete?: string;
  rightIcon?: ReactNode;
  required?: boolean;
}) {
  return (
    <div className={inputShell}>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={inputClass}
      />
      {rightIcon && <span className="pr-3">{rightIcon}</span>}
    </div>
  );
}
