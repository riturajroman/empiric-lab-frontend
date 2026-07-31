"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Lock, X } from "lucide-react";
import { requestOtp, resendOtp, verifyOtp, type AuthUser } from "@/lib/auth-client";
import { ApiRequestError } from "@/lib/api";

type AuthModalProps = {
  open: boolean;
  onClose: () => void;
  /** Called after a successful OTP verify (signup or login). */
  onSuccess?: (user: AuthUser) => void;
};

const DEFAULT_RESEND_COOLDOWN = 30;

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function retryAfterFromError(err: unknown): number | null {
  if (!(err instanceof ApiRequestError)) return null;
  const detail = err.details?.find((d) => d.field === "retryAfterSeconds");
  const n = detail ? Number(detail.issue) : NaN;
  return Number.isFinite(n) && n > 0 ? n : null;
}

/**
 * Central Sign up / Login modal — reusable across the app.
 * Fields: Name + Email (OTP flow). Left panel uses /signin.jpg.
 */
export default function AuthModal({ open, onClose, onSuccess }: AuthModalProps) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const isClient = useIsClient();
  const [form, setForm] = useState({ name: "", email: "" });
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"request" | "verify">("request");
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [resending, setResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const handleClose = useCallback(() => {
    setStep("request");
    setCode("");
    setStatus("idle");
    setStatusMessage("");
    setResending(false);
    setResendCooldown(0);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") handleClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, handleClose]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const id = window.setInterval(() => {
      setResendCooldown((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [resendCooldown]);

  function startCooldown(seconds?: number) {
    setResendCooldown(seconds && seconds > 0 ? seconds : DEFAULT_RESEND_COOLDOWN);
  }

  if (!open || !isClient) return null;

  async function handleRequestOtp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;
    setStatus("submitting");
    setStatusMessage("");
    try {
      const result = await requestOtp({ name: form.name, email: form.email });
      startCooldown(result.resendCooldownSeconds);
      setStep("verify");
      setStatus("idle");
    } catch (err) {
      setStatus("error");
      setStatusMessage(err instanceof ApiRequestError ? err.message : "Something went wrong. Please try again.");
      const retry = retryAfterFromError(err);
      if (retry) {
        startCooldown(retry);
        setStep("verify");
      }
    }
  }

  async function handleVerifyOtp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;
    setStatus("submitting");
    setStatusMessage("");
    try {
      const data = await verifyOtp({ email: form.email, code, name: form.name });
      onSuccess?.(data.user);
      handleClose();
    } catch (err) {
      setStatus("error");
      setStatusMessage(err instanceof ApiRequestError ? err.message : "Invalid or expired code. Please try again.");
    }
  }

  async function handleResend() {
    if (resending || resendCooldown > 0) return;
    setResending(true);
    setStatusMessage("");
    try {
      const result = await resendOtp({ email: form.email });
      startCooldown(result.resendCooldownSeconds);
      setStatus("idle");
    } catch (err) {
      setStatus("error");
      setStatusMessage(err instanceof ApiRequestError ? err.message : "Could not resend code.");
      const retry = retryAfterFromError(err);
      if (retry) startCooldown(retry);
    } finally {
      setResending(false);
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-100 flex items-stretch justify-center sm:items-center sm:p-4"
      role="presentation"
    >
      <button
        type="button"
        aria-label="Close dialog backdrop"
        className="absolute inset-0 z-0 cursor-pointer bg-[#040B16]/70 backdrop-blur-[3px]"
        onClick={handleClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 flex h-dvh w-full max-w-none flex-col overflow-hidden bg-white shadow-[0_40px_100px_rgba(4,11,22,0.5)] sm:h-auto sm:max-h-[min(640px,90dvh)] sm:max-w-220 sm:rounded-3xl"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={handleClose}
          aria-label="Close"
          className="absolute top-3 right-3 z-50 flex size-11 cursor-pointer items-center justify-center rounded-full bg-white text-[#0B1B33] shadow-[0_8px_24px_rgba(15,23,42,0.28)] ring-1 ring-black/8 transition hover:bg-[#F8FAFC] active:scale-95 sm:top-4 sm:right-4 sm:size-10"
        >
          <X className="size-5" strokeWidth={2.5} />
        </button>

        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-2">
          <div className="relative hidden overflow-hidden lg:block">
            <Image
              src="/signin.jpg"
              alt="Learners collaborating while signing up"
              fill
              sizes="440px"
              className="object-cover object-center"
              priority
            />
            <div
              aria-hidden
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(165deg, rgba(0,67,142,0.55) 0%, rgba(11,31,63,0.45) 40%, rgba(11,31,63,0.92) 100%)",
              }}
            />
            <div className="absolute inset-x-0 bottom-0 p-8 xl:p-10">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/25 backdrop-blur-sm">
                <Lock className="size-3.5" strokeWidth={2.5} />
                Secure access
              </div>
              <h3 className="mt-4 font-heading text-[28px] leading-tight font-bold text-white xl:text-[32px]">
                Unlock full interview answers
              </h3>
              <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-white/90">
                Sign up once to access beginner and advanced question sets with
                expert sample answers.
              </p>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain">
            <div className="relative h-28 shrink-0 overflow-hidden sm:h-32 lg:hidden">
              <Image
                src="/signin.jpg"
                alt=""
                fill
                sizes="100vw"
                className="object-cover object-[center_25%]"
                priority
              />
              <div
                aria-hidden
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(11,31,63,0.35) 0%, rgba(11,31,63,0.75) 100%)",
                }}
              />
              <div className="absolute inset-x-0 bottom-0 px-5 pb-4 pr-14">
                <p className="font-heading text-lg font-bold text-white">
                  Unlock full interview answers
                </p>
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-center px-5 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-10">
              <p className="text-[11px] font-bold tracking-[0.16em] text-secondary-700 uppercase">
                Empiric Access
              </p>
              <h2
                id={titleId}
                className="mt-2 font-heading text-[24px] leading-[1.15] font-bold tracking-tight text-[#0B1B33] sm:text-[28px]"
              >
                {step === "request" ? "Welcome! Sign up or Login" : "Enter the code we sent you"}
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-[#64748B] sm:text-[15px]">
                {step === "request"
                  ? "Enter your details to get a one-time password and continue."
                  : `We've sent a 6-digit code to ${form.email}.`}
              </p>

              {step === "request" ? (
                <form className="mt-6 flex flex-col gap-4 sm:mt-7 sm:gap-5" onSubmit={handleRequestOtp}>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold text-[#0B1B33]">
                      Name <span className="text-secondary-700">*</span>
                    </span>
                    <input
                      type="text"
                      name="name"
                      autoComplete="name"
                      required
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Your full name"
                      className={fieldClass}
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold text-[#0B1B33]">
                      Email <span className="text-secondary-700">*</span>
                    </span>
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="you@company.com"
                      className={fieldClass}
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    className="brand-gradient mt-1 inline-flex h-12.5 w-full cursor-pointer items-center justify-center rounded-xl text-base font-bold text-white shadow-[0_12px_32px_rgba(253,51,31,0.35)] transition hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 sm:h-13"
                  >
                    {status === "submitting" ? "Sending…" : "Get OTP"}
                  </button>
                  {status === "error" ? (
                    <p className="text-xs text-red-600">{statusMessage}</p>
                  ) : null}
                </form>
              ) : (
                <form className="mt-6 flex flex-col gap-4 sm:mt-7 sm:gap-5" onSubmit={handleVerifyOtp}>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold text-[#0B1B33]">
                      One-time code <span className="text-secondary-700">*</span>
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      required
                      maxLength={6}
                      pattern="[0-9]{6}"
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      placeholder="123456"
                      className={`${fieldClass} text-center text-lg tracking-[0.4em]`}
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={status === "submitting" || code.length !== 6}
                    className="brand-gradient mt-1 inline-flex h-12.5 w-full cursor-pointer items-center justify-center rounded-xl text-base font-bold text-white shadow-[0_12px_32px_rgba(253,51,31,0.35)] transition hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 sm:h-13"
                  >
                    {status === "submitting" ? "Verifying…" : "Verify & Continue"}
                  </button>
                  {status === "error" ? (
                    <p className="text-xs text-red-600">{statusMessage}</p>
                  ) : null}

                  <div className="flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setStep("request");
                        setCode("");
                        setStatus("idle");
                        setStatusMessage("");
                        setResendCooldown(0);
                      }}
                      className="cursor-pointer font-semibold text-[#0B1B33] hover:underline"
                    >
                      Change email
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleResend()}
                      disabled={resending || resendCooldown > 0}
                      className="cursor-pointer font-semibold text-primary-700 hover:underline disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {resending
                        ? "Resending…"
                        : resendCooldown > 0
                          ? `Resend in ${resendCooldown}s`
                          : "Resend code"}
                    </button>
                  </div>
                </form>
              )}

              <p className="mt-5 pb-[max(0.5rem,env(safe-area-inset-bottom))] text-xs leading-relaxed text-[#64748B] sm:mt-6">
                By tapping submit, you agree to Empiric{" "}
                <Link
                  href="/privacy-policy"
                  className="font-semibold text-primary-700 underline-offset-2 hover:underline"
                >
                  Privacy Policy
                </Link>{" "}
                and{" "}
                <Link
                  href="/terms-conditions"
                  className="font-semibold text-primary-700 underline-offset-2 hover:underline"
                >
                  Terms & Conditions
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

const fieldClass =
  "h-12.5 w-full rounded-xl border border-[#D0D7E2] bg-[#F8FAFC] px-4 text-[15px] text-[#0B1B33] outline-none transition placeholder:text-[#94A3B8] focus:border-primary-700 focus:bg-white focus:ring-4 focus:ring-primary-700/15 sm:h-13";
