"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { Lock, ShieldAlert, X } from "lucide-react";
import {
  EXISTING_ACCOUNT_LOGIN_MESSAGE,
  isExistingAccountError,
  isActiveSessionConflictError,
  parseActiveSessionConflictDetails,
  type ActiveSessionConflictInfo,
  loginWithPassword,
  requestPasswordResetOtp,
  requestSignupOtp,
  resendPasswordResetOtp,
  resendSignupOtp,
  resetPasswordWithOtp,
  verifySignupOtp,
  type AuthUser,
} from "@/lib/auth-client";
import { ApiRequestError } from "@/lib/api";
import { useOptionalSiteAuth } from "@/contexts/SiteAuthContext";
import { useToast } from "@/components/admin/Toast";

type AuthModalProps = {
  open: boolean;
  onClose: () => void;
  onSuccess?: (user: AuthUser, meta?: { guestCheckout?: boolean }) => void;
  /**
   * checkout: after email OTP, create a session so the guest can pay.
   * Login details are emailed only after a successful purchase.
   */
  intent?: "default" | "checkout";
  /** After login/signup, send learners to the user dashboard. */
  redirectToDashboard?: boolean;
};

type Step =
  | "login"
  | "signup"
  | "signup-otp"
  | "signup-done"
  | "forgot"
  | "forgot-otp";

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

export default function AuthModal({
  open,
  onClose,
  onSuccess,
  intent = "default",
  redirectToDashboard = false,
}: AuthModalProps) {
  const router = useRouter();
  const siteAuth = useOptionalSiteAuth();
  const titleId = useId();
  const toast = useToast();
  const closeRef = useRef<HTMLButtonElement>(null);
  const isClient = useIsClient();
  const [step, setStep] = useState<Step>("login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [resending, setResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [loginIn, setLoginIn] = useState(5);
  const [sessionConflict, setSessionConflict] = useState<ActiveSessionConflictInfo | null>(null);

  const handleClose = useCallback(() => {
    setStep("login");
    setCode("");
    setForm({
      name: "",
      email: "",
      phone: "",
      password: "",
      newPassword: "",
      confirmPassword: "",
    });
    setStatus("idle");
    setStatusMessage("");
    setSessionConflict(null);
    setResending(false);
    setResendCooldown(0);
    setLoginIn(5);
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
    const id = window.setInterval(
      () => setResendCooldown((s) => Math.max(0, s - 1)),
      1000,
    );
    return () => window.clearInterval(id);
  }, [resendCooldown]);

  useEffect(() => {
    if (!open || step !== "signup-done") return;
    if (loginIn <= 0) {
      const t = window.setTimeout(() => {
        handleClose();
        if (redirectToDashboard) {
          router.push("/user-dashboard/login?credentials=sent");
        }
      }, 0);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setLoginIn((n) => n - 1), 1000);
    return () => window.clearTimeout(t);
  }, [open, step, loginIn, handleClose, router, redirectToDashboard]);

  function startCooldown(seconds?: number) {
    setResendCooldown(
      seconds && seconds > 0 ? seconds : DEFAULT_RESEND_COOLDOWN,
    );
  }

  function fail(err: unknown, fallback: string) {
    setStatus("error");
    setStatusMessage(err instanceof ApiRequestError ? err.message : fallback);
    return retryAfterFromError(err);
  }

  if (!open || !isClient) return null;

  function goAfterAuth(user: AuthUser, meta?: { guestCheckout?: boolean }) {
    siteAuth?.setUser(user);
    onSuccess?.(user, meta);
    handleClose();
    if (!redirectToDashboard || intent === "checkout") return;
    if (user.role === "SUPER_ADMIN" || user.role === "VIEW_ADMIN") {
      router.push("/admin/dashboard");
      return;
    }
    router.push("/user-dashboard");
  }

  async function handleLogin(e?: React.FormEvent<HTMLFormElement>, force = false) {
    if (e) e.preventDefault();
    if (status === "submitting") return;
    setStatus("submitting");
    setStatusMessage("");
    try {
      const data = await loginWithPassword({
        email: form.email,
        password: form.password,
        force,
      });
      setSessionConflict(null);
      goAfterAuth(data.user);
    } catch (err) {
      if (isActiveSessionConflictError(err)) {
        setSessionConflict(parseActiveSessionConflictDetails(err) || {});
        setStatus("idle");
        return;
      }
      fail(err, "Could not sign in. Check your email and password.");
    }
  }

  async function handleSignupRequest(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;
    setStatus("submitting");
    setStatusMessage("");
    try {
      const result = await requestSignupOtp({
        name: form.name,
        email: form.email,
        phone: form.phone,
      });
      startCooldown(result.resendCooldownSeconds);
      setStep("signup-otp");
      setStatus("idle");
    } catch (err) {
      if (isExistingAccountError(err)) {
        setStep("login");
        setStatus("error");
        setStatusMessage(err.message || EXISTING_ACCOUNT_LOGIN_MESSAGE);
        return;
      }
      const retry = fail(err, "Could not send the verification code.");
      if (retry) {
        startCooldown(retry);
        setStep("signup-otp");
      }
    }
  }

  async function handleSignupVerify(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;
    setStatus("submitting");
    setStatusMessage("");
    try {
      const isCheckout = intent === "checkout";
      const data = await verifySignupOtp({
        email: form.email,
        code,
        name: form.name,
        phone: form.phone,
        issueSession: isCheckout,
        guestCheckout: isCheckout,
      });
      if (isCheckout && data.user) {
        goAfterAuth(data.user, { guestCheckout: true });
        return;
      }
      toast.success("Account created! We've emailed your temporary password.");
      setLoginIn(5);
      setStep("signup-done");
      setStatus("idle");
    } catch (err) {
      if (isExistingAccountError(err)) {
        setStep("login");
        setStatus("error");
        setStatusMessage(err.message || EXISTING_ACCOUNT_LOGIN_MESSAGE);
        return;
      }
      fail(err, "Invalid or expired code. Please try again.");
    }
  }

  async function handleForgotRequest(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;
    setStatus("submitting");
    setStatusMessage("");
    try {
      const result = await requestPasswordResetOtp({ email: form.email });
      startCooldown(result.resendCooldownSeconds);
      setStep("forgot-otp");
      setStatus("idle");
    } catch (err) {
      fail(err, "Could not send the verification code.");
    }
  }

  async function handleForgotReset(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;
    if (form.newPassword !== form.confirmPassword) {
      setStatus("error");
      setStatusMessage("Passwords do not match.");
      return;
    }
    setStatus("submitting");
    setStatusMessage("");
    try {
      await resetPasswordWithOtp({
        email: form.email,
        code,
        newPassword: form.newPassword,
      });
      setForm((p) => ({
        ...p,
        password: "",
        newPassword: "",
        confirmPassword: "",
      }));
      setCode("");
      setStep("login");
      setStatus("idle");
      setStatusMessage("");
    } catch (err) {
      fail(err, "Could not reset your password.");
    }
  }

  async function handleResend() {
    if (resending || resendCooldown > 0) return;
    setResending(true);
    setStatusMessage("");
    try {
      const result =
        step === "forgot-otp"
          ? await resendPasswordResetOtp({ email: form.email })
          : await resendSignupOtp({ email: form.email });
      startCooldown(result.resendCooldownSeconds);
      setStatus("idle");
    } catch (err) {
      if (isExistingAccountError(err)) {
        setStep("login");
        setStatus("error");
        setStatusMessage(err.message || EXISTING_ACCOUNT_LOGIN_MESSAGE);
        return;
      }
      const retry = fail(err, "Could not resend code.");
      if (retry) startCooldown(retry);
    } finally {
      setResending(false);
    }
  }

  const heading =
    step === "login"
      ? "Welcome back"
      : step === "signup" || step === "signup-otp"
        ? intent === "checkout"
          ? "Verify your email to continue"
          : "Create your account"
        : step === "signup-done"
          ? "Check your email"
          : "Reset your password";

  const subtext =
    step === "login"
      ? "Sign in with your email and password."
      : step === "signup"
        ? "We'll send a one-time code to confirm your email."
        : step === "signup-otp" || step === "forgot-otp"
          ? `We've sent a 6-digit code to ${form.email}.`
          : step === "signup-done"
            ? "We emailed your login ID and a temporary password."
            : "Enter the email on your account. We'll send a verification code.";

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
        className="relative z-10 flex h-dvh w-full max-w-none flex-col overflow-hidden bg-white shadow-[0_40px_100px_rgba(4,11,22,0.5)] sm:h-auto sm:max-h-[min(720px,90dvh)] sm:max-w-220 sm:rounded-3xl"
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
                Your learning, one login
              </h3>
              <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-white/90">
                Sign in with email and password. We only use a one-time code to
                verify a new email or reset a forgotten password.
              </p>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain">
            <div className="flex flex-1 flex-col justify-center px-5 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-10">
              <p className="text-[11px] font-bold tracking-[0.16em] text-secondary-700 uppercase">
                Empiric Access
              </p>
              <h2
                id={titleId}
                className="mt-2 font-heading text-[24px] leading-[1.15] font-bold tracking-tight text-[#0B1B33] sm:text-[28px]"
              >
                {heading}
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-[#64748B] sm:text-[15px]">
                {subtext}
              </p>

              {step === "login" || step === "signup" ? (
                <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-[#F1F5F9] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setStep("login");
                      setStatus("idle");
                      setStatusMessage("");
                    }}
                    className={`h-9 cursor-pointer rounded-lg text-sm font-semibold ${step === "login" ? "bg-white text-[#0B1B33] shadow-sm" : "text-slate-500"}`}
                  >
                    Log in
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStep("signup");
                      setStatus("idle");
                      setStatusMessage("");
                    }}
                    className={`h-9 cursor-pointer rounded-lg text-sm font-semibold ${step === "signup" ? "bg-white text-[#0B1B33] shadow-sm" : "text-slate-500"}`}
                  >
                    Sign up
                  </button>
                </div>
              ) : null}

              {step === "login" ? (
                <form
                  className="mt-6 flex flex-col gap-4"
                  onSubmit={handleLogin}
                >
                  <Field label="Email" required>
                    <input
                      type="email"
                      autoComplete="email"
                      required
                      value={form.email}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, email: e.target.value }))
                      }
                      placeholder="Enter your email id"
                      className={fieldClass}
                    />
                  </Field>
                  <Field label="Password" required>
                    <input
                      type="password"
                      autoComplete="current-password"
                      required
                      value={form.password}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, password: e.target.value }))
                      }
                      placeholder="Your password"
                      className={fieldClass}
                    />
                  </Field>
                  <button
                    type="button"
                    onClick={() => {
                      setStep("forgot");
                      setStatus("idle");
                      setStatusMessage("");
                    }}
                    className="cursor-pointer self-end text-xs font-semibold text-primary-700 hover:underline"
                  >
                    Forgot password?
                  </button>
                  {sessionConflict ? (
                    <div className="p-4 rounded-2xl bg-amber-50/95 border border-amber-300/90 text-slate-800 flex flex-col gap-3 shadow-xs">
                      <div className="flex items-start gap-3">
                        <div className="size-8 rounded-xl bg-amber-100 border border-amber-300/80 flex items-center justify-center text-amber-700 shrink-0 mt-0.5">
                          <ShieldAlert className="size-4.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-amber-950 uppercase tracking-wider">
                            Active Session Detected
                          </h4>
                          <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                            This account is currently active on another device
                            {sessionConflict.userAgent ? (
                              <span className="font-medium text-slate-900 block mt-1 break-all bg-amber-100/70 px-2 py-1 rounded-md border border-amber-200 text-[11px]">
                                {sessionConflict.userAgent.length > 55 ? `${sessionConflict.userAgent.slice(0, 55)}...` : sessionConflict.userAgent}
                              </span>
                            ) : null}
                          </p>
                          <p className="text-xs text-slate-600 mt-1">
                            Logging in here will sign out the other session.
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() => handleLogin(undefined, true)}
                          disabled={status === "submitting"}
                          className="cursor-pointer flex-1 py-2.5 px-3 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 active:bg-amber-800 shadow-sm transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
                        >
                          {status === "submitting" ? "Signing In..." : "Sign In & Disconnect Other"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSessionConflict(null)}
                          className="cursor-pointer py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 active:bg-slate-100 border border-slate-300 shadow-2xs transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <Submit loading={status === "submitting"} label="Log in" />
                  )}
                  {status === "error" ? (
                    <p className="text-xs text-red-600">{statusMessage}</p>
                  ) : null}
                </form>
              ) : null}

              {step === "signup" ? (
                <form
                  className="mt-6 flex flex-col gap-4"
                  onSubmit={handleSignupRequest}
                >
                  <Field label="Full name" required>
                    <input
                      type="text"
                      autoComplete="name"
                      required
                      value={form.name}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, name: e.target.value }))
                      }
                      placeholder="Enter your full name"
                      className={fieldClass}
                    />
                  </Field>
                  <Field label="Email" required>
                    <input
                      type="email"
                      autoComplete="email"
                      required
                      value={form.email}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, email: e.target.value }))
                      }
                      placeholder="Enter your email id"
                      className={fieldClass}
                    />
                  </Field>
                  <Field label="Phone" required>
                    <input
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      required
                      pattern="[0-9]{7,15}"
                      minLength={7}
                      maxLength={15}
                      value={form.phone}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, phone: e.target.value.replace(/\D/g, "").slice(0, 15) }))
                      }
                      placeholder="Enter your phone number"
                      className={fieldClass}
                    />
                  </Field>
                  <Submit
                    loading={status === "submitting"}
                    label="Send verification code"
                  />
                  {status === "error" ? (
                    <p className="text-xs text-red-600">{statusMessage}</p>
                  ) : null}
                </form>
              ) : null}

              {step === "signup-otp" || step === "forgot-otp" ? (
                <form
                  className="mt-6 flex flex-col gap-4"
                  onSubmit={
                    step === "signup-otp"
                      ? handleSignupVerify
                      : handleForgotReset
                  }
                >
                  <Field label="One-time code" required>
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      required
                      maxLength={6}
                      pattern="[0-9]{6}"
                      value={code}
                      onChange={(e) =>
                        setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                      }
                      placeholder="123456"
                      className={`${fieldClass} text-center text-lg tracking-[0.4em]`}
                    />
                  </Field>
                  {step === "forgot-otp" ? (
                    <>
                      <Field label="New password" required>
                        <input
                          type="password"
                          autoComplete="new-password"
                          required
                          minLength={8}
                          value={form.newPassword}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              newPassword: e.target.value,
                            }))
                          }
                          placeholder="At least 8 characters"
                          className={fieldClass}
                        />
                      </Field>
                      <Field label="Confirm password" required>
                        <input
                          type="password"
                          autoComplete="new-password"
                          required
                          minLength={8}
                          value={form.confirmPassword}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              confirmPassword: e.target.value,
                            }))
                          }
                          placeholder="Repeat new password"
                          className={fieldClass}
                        />
                      </Field>
                    </>
                  ) : null}
                  <Submit
                    loading={status === "submitting"}
                    disabled={code.length !== 6}
                    label={
                      step === "signup-otp"
                        ? "Verify email"
                        : "Set new password"
                    }
                  />
                  {status === "error" ? (
                    <p className="text-xs text-red-600">{statusMessage}</p>
                  ) : null}
                  <div className="flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setStep(step === "forgot-otp" ? "forgot" : "signup");
                        setCode("");
                        setStatus("idle");
                        setStatusMessage("");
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
              ) : null}

              {step === "signup-done" ? (
                <div className="mt-6">
                  <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                    We sent your <span className="font-semibold">login ID</span>{" "}
                    (this email) and a{" "}
                    <span className="font-semibold">temporary password</span> to{" "}
                    <span className="font-semibold">{form.email}</span>. Check
                    your inbox, then sign in.
                  </p>
                  {redirectToDashboard ? (
                    <p className="mt-3 text-center text-sm text-slate-500">
                      Redirecting to login in {loginIn}s…
                    </p>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      if (redirectToDashboard) {
                        router.push("/user-dashboard/login?credentials=sent");
                      }
                    }}
                    className="brand-gradient mt-5 inline-flex h-12.5 w-full cursor-pointer items-center justify-center rounded-xl text-base font-bold text-white shadow-[0_12px_32px_rgba(253,51,31,0.35)]"
                  >
                    {redirectToDashboard ? "Go to login now" : "Continue"}
                  </button>
                </div>
              ) : null}

              {step === "forgot" ? (
                <form
                  className="mt-6 flex flex-col gap-4"
                  onSubmit={handleForgotRequest}
                >
                  <Field label="Email" required>
                    <input
                      type="email"
                      autoComplete="email"
                      required
                      value={form.email}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, email: e.target.value }))
                      }
                      placeholder="Enter your email id"
                      className={fieldClass}
                    />
                  </Field>
                  <Submit
                    loading={status === "submitting"}
                    label="Send verification code"
                  />
                  {status === "error" ? (
                    <p className="text-xs text-red-600">{statusMessage}</p>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => {
                      setStep("signup");
                      setStatus("idle");
                      setStatusMessage("");
                    }}
                    className="cursor-pointer text-center text-xs font-semibold text-primary-700 hover:underline"
                  >
                    No account yet? Sign up
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStep("login");
                      setStatus("idle");
                      setStatusMessage("");
                    }}
                    className="cursor-pointer text-center text-xs font-semibold text-slate-500 hover:underline"
                  >
                    Back to login
                  </button>
                </form>
              ) : null}

              <p className="mt-5 pb-[max(0.5rem,env(safe-area-inset-bottom))] text-xs leading-relaxed text-[#64748B] sm:mt-6">
                By continuing, you agree to Empiric{" "}
                <Link
                  href="/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-primary-700 underline-offset-2 hover:underline"
                >
                  Privacy Policy
                </Link>{" "}
                and{" "}
                <Link
                  href="/terms-conditions"
                  target="_blank"
                  rel="noopener noreferrer"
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

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-[#0B1B33]">
        {label}{" "}
        {required ? <span className="text-secondary-700">*</span> : null}
      </span>
      {children}
    </label>
  );
}

function Submit({
  loading,
  label,
  disabled,
}: {
  loading: boolean;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={loading || disabled}
      className="brand-gradient mt-1 inline-flex h-12.5 w-full cursor-pointer items-center justify-center rounded-xl text-base font-bold text-white shadow-[0_12px_32px_rgba(253,51,31,0.35)] transition hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 sm:h-13"
    >
      {loading ? "Please wait…" : label}
    </button>
  );
}

const fieldClass =
  "h-12.5 w-full rounded-xl border border-[#D0D7E2] bg-[#F8FAFC] px-4 text-[15px] text-[#0B1B33] outline-none transition placeholder:text-[#94A3B8] focus:border-primary-700 focus:bg-white focus:ring-4 focus:ring-primary-700/15 sm:h-13";
