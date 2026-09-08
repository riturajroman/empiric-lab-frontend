"use client";

import Image from "next/image";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  Phone,
  UserRound,
  Users,
  Video,
  X,
} from "lucide-react";
import CountryCodeSelect from "@/components/forms/CountryCodeSelect";
import { DpdpConsentCheckbox } from "@/components/forms/DpdpConsentCheckbox";
import { useCountryDialCodes } from "@/hooks/useCountryDialCodes";
import { ApiRequestError } from "@/lib/api";
import type { CountryDialCode } from "@/lib/countryDialCodes";
import { registerForMeetup } from "@/lib/leads";
import { useToast } from "@/components/admin/Toast";
import type { MeetupEvent } from "@/types/meetups";

export type MeetupModalMode = "details" | "register";

type MeetupModalProps = {
  meetup: MeetupEvent | null;
  mode: MeetupModalMode;
  onModeChange: (mode: MeetupModalMode) => void;
  onClose: () => void;
};

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

const MODE_LABEL: Record<MeetupEvent["mode"], string> = {
  online: "Online",
  offline: "On-site",
  hybrid: "Hybrid",
};

/**
 * Shared meetup modal — seamless switch between details and registration.
 */
export default function MeetupModal({
  meetup,
  mode,
  onModeChange,
  onClose,
}: MeetupModalProps) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const isClient = useIsClient();
  const toast = useToast();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    company: "",
    jobTitle: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "submitting" | "error"
  >("idle");
  const [submitError, setSubmitError] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [consentError, setConsentError] = useState(false);
  const { countries, selectedCountry, setSelectedCountry, loading, dialCode } =
    useCountryDialCodes();

  useEffect(() => {
    if (!meetup) {
      resetForm();
      return;
    }

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        resetForm();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [meetup, onClose]);

  function resetForm() {
    setForm({
      fullName: "",
      email: "",
      phone: "",
      company: "",
      jobTitle: "",
    });
    setSubmitted(false);
    setSubmitStatus("idle");
    setSubmitError("");
    setAgreed(false);
    setConsentError(false);
  }

  function handleClose() {
    resetForm();
    onClose();
  }

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleRegister() {
    if (!meetup || submitStatus === "submitting") return;
    if (!agreed) {
      setConsentError(true);
      return;
    }
    const cleanDigits = form.phone.replace(/\D/g, "");
    if (!cleanDigits || cleanDigits.length < 7 || cleanDigits.length > 15) {
      toast.error("Please enter a valid phone number (7 to 15 digits)");
      setSubmitError("Please enter a valid phone number (7 to 15 digits)");
      return;
    }
    setSubmitStatus("submitting");
    setSubmitError("");
    try {
      await registerForMeetup(meetup.id, {
        name: form.fullName,
        email: form.email,
        phone: `${dialCode}${cleanDigits}`,
        company: form.company || undefined,
        jobTitle: form.jobTitle || undefined,
      });
      setSubmitStatus("idle");
      setSubmitted(true);
      toast.success("You're registered!");
      window.setTimeout(() => {
        resetForm();
        onClose();
      }, 3000);
    } catch (err) {
      setSubmitStatus("error");
      const msg =
        err instanceof ApiRequestError
          ? err.message
          : "Something went wrong. Please try again.";
      setSubmitError(msg);
      toast.error(msg);

      if (
        msg.includes("captured your details") ||
        msg.includes("already registered") ||
        msg.includes("priority waitlist")
      ) {
        window.setTimeout(() => {
          resetForm();
          onClose();
        }, 3800);
      }
    }
  }

  if (!meetup || !isClient) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-100 flex items-end justify-center sm:items-center sm:p-4"
      role="presentation"
    >
      <button
        type="button"
        aria-label="Close dialog backdrop"
        className="absolute inset-0 bg-[#040B16]/72 backdrop-blur-[3px] transition-opacity"
        onClick={handleClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 flex w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-[0_40px_100px_rgba(4,11,22,0.5)] sm:max-h-[min(720px,90dvh)] sm:rounded-3xl"
      >
        {/* Sticky header */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#E8EEF5] bg-white px-5 py-4 sm:px-7 sm:py-5">
          <div className="min-w-0 flex-1 pr-2">
            {mode === "register" ? (
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  onModeChange("details");
                }}
                className="mb-2 inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-primary-700 transition hover:gap-2"
              >
                <ArrowLeft className="size-3.5" strokeWidth={2.5} />
                Back to details
              </button>
            ) : null}
            <p className="text-[11px] font-bold tracking-[0.14em] text-secondary-700 uppercase">
              {mode === "details" ? "Meetup Details" : "Register for Meetup"}
            </p>
            <h2
              id={titleId}
              className="mt-1 font-heading text-lg leading-snug font-bold tracking-tight text-[#0B1B33] sm:text-xl"
            >
              {meetup.title}
            </h2>
            {mode === "register" ? (
              <p className="mt-1.5 text-xs leading-snug text-[#64748B] sm:text-sm">
                {meetup.dateLabel} · {meetup.timeLabel} · {meetup.locationLabel}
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

        {/* Body — crossfade between modes */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div key={mode} className="transition-opacity duration-200">
            {mode === "details" ? (
              <DetailsView
                meetup={meetup}
                onRegister={() => {
                  setSubmitted(false);
                  onModeChange("register");
                }}
              />
            ) : submitted ? (
              <SuccessView
                meetupTitle={meetup.title}
                onClose={handleClose}
                onViewDetails={() => {
                  setSubmitted(false);
                  onModeChange("details");
                }}
              />
            ) : (
              <RegisterView
                form={form}
                dialCode={dialCode}
                countries={countries}
                selectedCountry={selectedCountry}
                loading={loading}
                onSelectCountry={setSelectedCountry}
                onUpdate={update}
                onSubmit={handleRegister}
                submitting={submitStatus === "submitting"}
                errorMessage={
                  submitStatus === "error" ? submitError : undefined
                }
                agreed={agreed}
                onAgreedChange={(c) => {
                  setAgreed(c);
                  if (c) setConsentError(false);
                }}
                consentError={consentError}
              />
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function DetailsView({
  meetup,
  onRegister,
}: {
  meetup: MeetupEvent;
  onRegister: () => void;
}) {
  return (
    <div>
      <div className="relative aspect-video overflow-hidden bg-[#D7E4F4] sm:aspect-21/9">
        {meetup.image ? (
          <Image
            src={meetup.image}
            alt=""
            fill
            sizes="(min-width: 768px) 768px, 100vw"
            className="object-cover"
          />
        ) : null}
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(4,11,22,0.1) 0%, rgba(0,67,142,0.45) 100%)",
          }}
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-2 sm:top-4 sm:left-4">
          {meetup.isFree && (
            <span className="rounded-md bg-[#16A34A] px-2.5 py-1 text-[11px] font-bold tracking-wide text-white uppercase shadow-[0_6px_14px_rgba(22,163,74,0.35)]">
              Free
            </span>
          )}
          <span className="rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11px] font-bold tracking-widest text-white uppercase backdrop-blur-sm">
            {meetup.topic}
          </span>
        </div>
      </div>

      <div className="px-5 py-5 sm:px-7 sm:py-6">
        <p className="text-sm leading-relaxed text-[#475569]">
          {meetup.summary}
        </p>

        <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <MetaRow
            icon={CalendarDays}
            label="Date"
            value={meetup.dateLabel}
            tone="primary"
          />
          <MetaRow
            icon={Clock3}
            label="Time"
            value={`${meetup.timeLabel}${meetup.durationLabel ? ` · ${meetup.durationLabel}` : ""}`}
            tone="secondary"
          />
          <MetaRow
            icon={meetup.mode === "online" ? Video : MapPin}
            label={meetup.mode === "online" ? "Format" : "Location"}
            value={
              meetup.mode === "online"
                ? "Online Virtual Session"
                : `${meetup.city || meetup.locationLabel || "On-site"} · ${MODE_LABEL[meetup.mode]}`
            }
          />
          <MetaRow
            icon={Users}
            label="Seats"
            value={meetup.seatsLabel || "Limited Seats"}
          />
        </ul>

        {meetup.mode === "online" ? (
          <div className="mt-5 rounded-2xl border border-primary-100 bg-[#EEF5FF]/70 p-4">
            <div className="flex items-start gap-3">
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-700 text-white shadow-sm">
                <Video className="size-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-[#0B1B33]">
                  Live Interactive Online Session
                </p>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  Live session with Q&A. The meeting link and joining details
                  will be sent directly to your registered email address before
                  the event starts.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border border-[#E8EEF5] bg-[#F8F9FB] p-4">
            <div className="flex items-start gap-3">
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-700 text-white shadow-sm">
                <MapPin className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[#0B1B33]">
                  {meetup.city || meetup.locationLabel || "In-Person Venue"} ·
                  On-site Masterclass
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                  Exact venue name, full street address, and Google Maps
                  directions will be sent directly to your registered email
                  address upon confirmation.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-5 flex items-center gap-3 rounded-2xl border border-[#E8EEF5] bg-white px-4 py-3.5 shadow-xs">
          <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-[#EEF5FF] text-primary-700">
            <UserRound className="size-5" strokeWidth={2.1} />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#0B1B33]">
              {meetup.hostName}
            </p>
            <p className="text-xs text-[#64748B]">{meetup.hostRole}</p>
          </div>
        </div>

        <div className="mt-6">
          <h3 className="font-heading text-base font-bold text-[#0B1B33]">
            Agenda
          </h3>
          <ol className="mt-3 space-y-2.5">
            {meetup.agenda.map((item, index) => (
              <li
                key={item}
                className="flex items-start gap-3 text-sm text-[#475569]"
              >
                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-[#EEF5FF] text-[11px] font-bold text-primary-700">
                  {index + 1}
                </span>
                {item}
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-6">
          <h3 className="font-heading text-base font-bold text-[#0B1B33]">
            What to expect
          </h3>
          <ul className="mt-3 space-y-2">
            {meetup.whatToExpect.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm text-[#475569]"
              >
                <Check
                  className="mt-0.5 size-4 shrink-0 text-[#16A34A]"
                  strokeWidth={2.5}
                />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="sticky bottom-0 border-t border-[#E8EEF5] bg-white/95 px-5 py-4 backdrop-blur-sm sm:px-7 sm:py-5">
        <button
          type="button"
          onClick={onRegister}
          className="brand-gradient inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-[15px] font-bold text-white shadow-[0_10px_24px_rgba(253,51,31,0.28)] transition hover:brightness-105"
        >
          Register for this meetup
          <ArrowRight className="size-4" strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}

function RegisterView({
  form,
  dialCode,
  countries,
  selectedCountry,
  loading,
  onSelectCountry,
  onUpdate,
  onSubmit,
  submitting,
  errorMessage,
  agreed,
  onAgreedChange,
  consentError,
}: {
  form: {
    fullName: string;
    email: string;
    phone: string;
    company: string;
    jobTitle: string;
  };
  dialCode: string;
  countries: CountryDialCode[];
  selectedCountry: string;
  loading: boolean;
  onSelectCountry: (code: string) => void;
  onUpdate: (
    field: "fullName" | "email" | "phone" | "company" | "jobTitle",
    value: string,
  ) => void;
  onSubmit: () => void;
  submitting?: boolean;
  errorMessage?: string;
  agreed: boolean;
  onAgreedChange: (checked: boolean) => void;
  consentError: boolean;
}) {
  return (
    <form
      className="flex flex-col"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <div className="grid grid-cols-1 gap-3 px-5 py-4 sm:grid-cols-2 sm:gap-3.5 sm:px-7 sm:py-5">
        <input
          type="text"
          required
          value={form.fullName}
          onChange={(e) => onUpdate("fullName", e.target.value)}
          placeholder="Enter your full name *"
          autoComplete="name"
          className={inputClass}
        />
        <input
          type="email"
          required
          value={form.email}
          onChange={(e) => onUpdate("email", e.target.value)}
          placeholder="Enter your email id"
          autoComplete="email"
          className={inputClass}
        />

        <div className="flex h-12 items-center gap-2 rounded-xl border border-[#0B1B33]/70 bg-white px-2.5 focus-within:border-primary-700 sm:col-span-2 sm:px-3">
          <input type="hidden" name="countryCode" value={dialCode} />
          <CountryCodeSelect
            countries={countries}
            selectedCode={selectedCountry}
            loading={loading}
            onSelect={onSelectCountry}
          />
          <span className="h-5 w-px shrink-0 bg-[#D2D5DA]" aria-hidden />
          <input
            type="tel"
            inputMode="numeric"
            required
            autoComplete="tel-national"
            pattern="[0-9]{7,15}"
            minLength={7}
            maxLength={15}
            value={form.phone}
            onChange={(e) => onUpdate("phone", e.target.value.replace(/\D/g, "").slice(0, 15))}
            placeholder="Enter your phone number"
            className="min-w-0 flex-1 bg-transparent py-2 text-sm text-[#0F172A] outline-none placeholder:text-[#94A3B8]"
          />
          <Phone className="size-4 shrink-0 text-[#94A3B8]" strokeWidth={1.8} />
        </div>

        <input
          type="text"
          value={form.company}
          onChange={(e) => onUpdate("company", e.target.value)}
          placeholder="Company Name (optional)"
          autoComplete="organization"
          className={inputClass}
        />
        <input
          type="text"
          value={form.jobTitle}
          onChange={(e) => onUpdate("jobTitle", e.target.value)}
          placeholder="Job Title (optional)"
          autoComplete="organization-title"
          className={inputClass}
        />
      </div>

      <div className="sticky bottom-0 border-t border-[#E8EEF5] bg-[#F4F8FD] px-5 py-4 sm:px-7 sm:py-5">
        <DpdpConsentCheckbox
          checked={agreed}
          onChange={onAgreedChange}
          hasError={consentError}
          variant="compact"
        />
        <button
          type="submit"
          disabled={submitting}
          className="brand-gradient mt-3 inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-xl text-[15px] font-bold text-white shadow-[0_10px_24px_rgba(253,51,31,0.28)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70 sm:mt-4"
        >
          {submitting ? "Submitting…" : "Confirm Registration"}
        </button>
        {errorMessage ? (
          <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs leading-relaxed font-medium text-amber-900 shadow-xs">
            {errorMessage}
          </div>
        ) : null}
      </div>
    </form>
  );
}

function SuccessView({
  meetupTitle,
  onClose,
  onViewDetails,
}: {
  meetupTitle: string;
  onClose: () => void;
  onViewDetails: () => void;
}) {
  return (
    <div className="flex flex-col items-center px-5 py-10 text-center sm:px-7 sm:py-14">
      <span className="inline-flex size-16 items-center justify-center rounded-full bg-[#DCFCE7] text-[#16A34A] shadow-[0_8px_24px_rgba(22,163,74,0.2)]">
        <Check className="size-8" strokeWidth={2.5} />
      </span>
      <h3 className="mt-5 font-heading text-xl font-bold text-[#0B1B33] sm:text-2xl">
        You’re registered!
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-[#64748B] sm:text-base">
        We’ve reserved your seat for{" "}
        <span className="font-semibold text-[#0B1B33]">{meetupTitle}</span>.
        Check your email for confirmation and joining details.
      </p>
      <div className="mt-8 flex w-full max-w-sm flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onViewDetails}
          className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center rounded-xl border border-[#D7E4F4] bg-white text-sm font-bold text-primary-700 transition hover:bg-[#F4F8FD]"
        >
          View details
        </button>
        <button
          type="button"
          onClick={onClose}
          className="brand-gradient inline-flex h-11 flex-1 cursor-pointer items-center justify-center rounded-xl text-sm font-bold text-white transition hover:brightness-105"
        >
          Done
        </button>
      </div>
    </div>
  );
}

function MetaRow({
  icon: Icon,
  label,
  value,
  tone = "muted",
}: {
  icon: typeof CalendarDays;
  label: string;
  value: string;
  tone?: "primary" | "secondary" | "muted";
}) {
  const toneClass =
    tone === "primary"
      ? "text-primary-700"
      : tone === "secondary"
        ? "text-secondary-700"
        : "text-[#64748B]";

  return (
    <li className="flex items-start gap-2.5 rounded-xl border border-[#E8EEF5] bg-white px-3.5 py-3">
      <Icon
        className={`mt-0.5 size-4 shrink-0 ${toneClass}`}
        strokeWidth={2.1}
      />
      <div className="min-w-0">
        <p className="text-[11px] font-bold tracking-wide text-[#94A3B8] uppercase">
          {label}
        </p>
        <p className="mt-0.5 text-sm font-medium text-[#0F172A]">{value}</p>
      </div>
    </li>
  );
}

const inputClass =
  "h-12 w-full rounded-xl border border-[#0B1B33]/70 bg-white px-4 text-sm text-[#0F172A] outline-none placeholder:text-[#94A3B8] transition focus:border-primary-700";
