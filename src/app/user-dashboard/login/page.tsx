"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, ShieldAlert } from "lucide-react";
import { useUserAuth } from "@/contexts/UserAuthContext";
import { ApiRequestError } from "@/lib/api";
import { Button, Field, Input } from "@/components/admin/ui";
import { useToast } from "@/components/admin/Toast";
import {
  EXISTING_ACCOUNT_LOGIN_MESSAGE,
  isExistingAccountError,
  isActiveSessionConflictError,
  parseActiveSessionConflictDetails,
  type ActiveSessionConflictInfo,
  requestSignupOtp,
  resendSignupOtp,
  requestPasswordResetOtp,
  resendPasswordResetOtp,
} from "@/lib/auth-client";

export default function UserDashboardLoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

type Step = "login" | "signup" | "signup-otp" | "signup-done" | "forgot" | "forgot-otp";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();
  const { user, loading, isUser, login, verifySignup, resetPassword, logout } =
    useUserAuth();

  const [step, setStep] = useState<Step>("login");
  const [manualNotice, setManualNotice] = useState(false);
  const inboxNotice = manualNotice || searchParams.get("credentials") === "sent";
  const [loginIn, setLoginIn] = useState(5);
  const [resending, setResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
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
  const [message, setMessage] = useState("");
  const [sessionConflict, setSessionConflict] = useState<ActiveSessionConflictInfo | null>(null);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const id = window.setInterval(
      () => setResendCooldown((s) => Math.max(0, s - 1)),
      1000,
    );
    return () => window.clearInterval(id);
  }, [resendCooldown]);

  useEffect(() => {
    if (step !== "signup-done") return;
    if (loginIn <= 0) {
      const t = window.setTimeout(() => {
        setManualNotice(true);
        setStep("login");
        setCode("");
        setMessage("");
        setSessionConflict(null);
        setStatus("idle");
      }, 0);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setLoginIn((n) => n - 1), 1000);
    return () => window.clearTimeout(t);
  }, [step, loginIn]);

  useEffect(() => {
    if (loading || step !== "login" || inboxNotice) return;
    if (user && isUser) {
      router.replace(searchParams.get("next") || "/user-dashboard");
    }
  }, [loading, user, isUser, step, inboxNotice, router, searchParams]);

  function fail(err: unknown, fallback: string) {
    setStatus("error");
    setMessage(err instanceof ApiRequestError ? err.message : fallback);
  }

  async function afterLogin(user: { role: string }) {
    if (user.role !== "USER") {
      await logout();
      setStatus("error");
      setMessage("This login is for learner accounts. Admins should use the Admin Panel instead.");
      return;
    }
    router.replace(searchParams.get("next") || "/user-dashboard");
  }

  async function handleLogin(e?: React.FormEvent<HTMLFormElement>, force = false) {
    if (e) e.preventDefault();
    setStatus("submitting");
    setMessage("");
    try {
      const user = await login({ email: form.email, password: form.password, force });
      setSessionConflict(null);
      await afterLogin(user);
    } catch (err) {
      if (isActiveSessionConflictError(err)) {
        setSessionConflict(parseActiveSessionConflictDetails(err) || {});
        setStatus("idle");
        return;
      }
      fail(err, "Invalid email or password.");
    }
  }

  async function handleSignupRequest(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setMessage("");
    try {
      const result = await requestSignupOtp({ name: form.name, email: form.email, phone: form.phone });
      setResendCooldown(result?.resendCooldownSeconds ?? 30);
      setStep("signup-otp");
      setStatus("idle");
      toast.success("Verification code sent to your email!");
    } catch (err) {
      if (isExistingAccountError(err)) {
        setStep("login");
        setStatus("error");
        setMessage(err.message || EXISTING_ACCOUNT_LOGIN_MESSAGE);
        return;
      }
      fail(err, "Could not send the verification code.");
    }
  }

  async function handleSignupVerify(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setMessage("");
    try {
      await verifySignup({ email: form.email, code, name: form.name, phone: form.phone, issueSession: false });
      toast.success("Account created! We've emailed your temporary password.");
      setLoginIn(5);
      setStep("signup-done");
      setStatus("idle");
    } catch (err) {
      if (isExistingAccountError(err)) {
        setStep("login");
        setStatus("error");
        setMessage(err.message || EXISTING_ACCOUNT_LOGIN_MESSAGE);
        return;
      }
      fail(err, "Invalid or expired code.");
    }
  }

  async function handleForgotRequest(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setMessage("");
    try {
      const result = await requestPasswordResetOtp({ email: form.email });
      setResendCooldown(result?.resendCooldownSeconds ?? 30);
      setStep("forgot-otp");
      setStatus("idle");
      toast.success("Verification code sent to your email!");
    } catch (err) {
      fail(err, "Could not send the verification code.");
    }
  }

  async function handleResend() {
    if (resending || resendCooldown > 0) return;
    setResending(true);
    setMessage("");
    try {
      const result =
        step === "forgot-otp"
          ? await resendPasswordResetOtp({ email: form.email })
          : await resendSignupOtp({ email: form.email });
      setResendCooldown(result?.resendCooldownSeconds ?? 30);
      setStatus("idle");
      toast.success("Verification code resent! Check your inbox.");
    } catch (err) {
      if (isExistingAccountError(err)) {
        setStep("login");
        setStatus("error");
        setMessage(err.message || EXISTING_ACCOUNT_LOGIN_MESSAGE);
        return;
      }
      fail(err, "Could not resend the code.");
    } finally {
      setResending(false);
    }
  }

  async function handleForgotReset(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) {
      setStatus("error");
      setMessage("Passwords do not match.");
      return;
    }
    setStatus("submitting");
    setMessage("");
    try {
      await resetPassword({ email: form.email, code, newPassword: form.newPassword });
      setCode("");
      setForm((p) => ({ ...p, password: "", newPassword: "", confirmPassword: "" }));
      setStep("login");
      setStatus("idle");
      setMessage("Password updated. Log in with your new password.");
    } catch (err) {
      fail(err, "Could not reset your password.");
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="inline-flex size-9 items-center justify-center rounded-full bg-primary-700/10 text-primary-700">
            <Lock className="size-4.5" strokeWidth={2} />
          </span>
          <div>
            <p className="font-heading text-base font-bold text-slate-900">My EmpiricLab</p>
            <p className="text-xs text-slate-500">
              {step === "login"
                ? "Sign in with email and password"
                : step === "signup" || step === "signup-otp"
                  ? "Verify your email to create an account"
                  : step === "signup-done"
                    ? "Check your inbox"
                    : "Reset your password"}
            </p>
          </div>
        </div>

        {step === "login" ? (
          <form className="mt-6 flex flex-col gap-4" onSubmit={handleLogin}>
            {inboxNotice ? (
              <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                We emailed your <span className="font-semibold">login ID</span> and a{" "}
                <span className="font-semibold">temporary password</span>
                {form.email ? (
                  <>
                    {" "}
                    to <span className="font-semibold">{form.email}</span>
                  </>
                ) : null}
                . Check your inbox, then sign in here.
              </p>
            ) : null}
            <Field label="Email" required>
              <Input
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="Enter your email id"
              />
            </Field>
            <Field label="Password" required>
              <Input
                type="password"
                required
                autoComplete="current-password"
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                placeholder="Your password"
              />
            </Field>
            <button
              type="button"
              onClick={() => {
                setStep("forgot");
                setStatus("idle");
                setMessage("");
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
              <Button type="submit" className="w-full" loading={status === "submitting"}>
                Log in
              </Button>
            )}
            {message ? (
              <p className={`text-xs ${status === "error" ? "text-red-600" : "text-emerald-700"}`}>{message}</p>
            ) : null}
            <button
              type="button"
              onClick={() => {
                setStep("signup");
                setStatus("idle");
                setMessage("");
              }}
              className="cursor-pointer text-center text-xs font-semibold text-slate-500 hover:underline"
            >
              New here? Create an account
            </button>
          </form>
        ) : null}

        {step === "signup" ? (
          <form className="mt-6 flex flex-col gap-4" onSubmit={handleSignupRequest}>
            <Field label="Full name" required>
              <Input
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Enter your full name"
              />
            </Field>
            <Field label="Email" required>
              <Input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="Enter your email id"
              />
            </Field>
            <Field label="Phone" required>
              <Input
                type="tel"
                inputMode="numeric"
                required
                pattern="[0-9]{7,15}"
                minLength={7}
                maxLength={15}
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value.replace(/\D/g, "").slice(0, 15) }))}
                placeholder="Enter your phone number"
              />
            </Field>
            <Button type="submit" className="w-full" loading={status === "submitting"}>
              Send verification code
            </Button>
            {status === "error" ? <p className="text-xs text-red-600">{message}</p> : null}
            <button
              type="button"
              onClick={() => {
                setStep("login");
                setStatus("idle");
                setMessage("");
              }}
              className="cursor-pointer text-center text-xs font-semibold text-slate-500 hover:underline"
            >
              Already have an account? Log in
            </button>
          </form>
        ) : null}

        {step === "signup-otp" ? (
          <form className="mt-6 flex flex-col gap-4" onSubmit={handleSignupVerify}>
            <p className="text-sm text-slate-600">
              We&apos;ve sent a 6-digit code to <span className="font-semibold text-slate-900">{form.email}</span>.
            </p>
            <Field label="One-time code" required>
              <Input
                required
                maxLength={6}
                inputMode="numeric"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="123456"
                className="text-center text-lg tracking-[0.4em]"
              />
            </Field>
            <Button type="submit" className="w-full" loading={status === "submitting"} disabled={code.length !== 6}>
              Verify email
            </Button>
            {status === "error" ? <p className="text-xs text-red-600">{message}</p> : null}
            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  setStep("signup");
                  setCode("");
                  setStatus("idle");
                  setMessage("");
                }}
                className="cursor-pointer font-semibold text-slate-700 hover:underline"
              >
                Change email
              </button>
              <button
                type="button"
                onClick={() => void handleResend()}
                disabled={resending || resendCooldown > 0}
                className="cursor-pointer font-semibold text-primary-700 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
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
              We sent your <span className="font-semibold">login ID</span> (this email) and a{" "}
              <span className="font-semibold">temporary password</span> to{" "}
              <span className="font-semibold">{form.email}</span>. Check your inbox, then sign in.
            </p>
            <p className="mt-3 text-center text-sm text-slate-500">Redirecting to login in {loginIn}s…</p>
            <Button
              type="button"
              className="mt-4 w-full"
              onClick={() => {
                setManualNotice(true);
                setStep("login");
                setCode("");
                setMessage("");
                setStatus("idle");
              }}
            >
              Go to login now
            </Button>
          </div>
        ) : null}

        {step === "forgot" ? (
          <form className="mt-6 flex flex-col gap-4" onSubmit={handleForgotRequest}>
            <Field label="Email" required>
              <Input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="Enter your email id"
              />
            </Field>
            <Button type="submit" className="w-full" loading={status === "submitting"}>
              Send verification code
            </Button>
            {status === "error" ? <p className="text-xs text-red-600">{message}</p> : null}
            <button
              type="button"
              onClick={() => {
                setStep("signup");
                setStatus("idle");
                setMessage("");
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
                setMessage("");
              }}
              className="cursor-pointer text-center text-xs font-semibold text-slate-500 hover:underline"
            >
              Back to login
            </button>
          </form>
        ) : null}

        {step === "forgot-otp" ? (
          <form className="mt-6 flex flex-col gap-4" onSubmit={handleForgotReset}>
            <p className="text-sm text-slate-600">
              We&apos;ve sent a 6-digit code to <span className="font-semibold text-slate-900">{form.email}</span>.
            </p>
            <Field label="One-time code" required>
              <Input
                required
                maxLength={6}
                inputMode="numeric"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="123456"
                className="text-center text-lg tracking-[0.4em]"
              />
            </Field>
            <Field label="New password" required>
              <Input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={form.newPassword}
                onChange={(e) => setForm((p) => ({ ...p, newPassword: e.target.value }))}
                placeholder="At least 8 characters"
              />
            </Field>
            <Field label="Confirm password" required>
              <Input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={form.confirmPassword}
                onChange={(e) => setForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                placeholder="Repeat new password"
              />
            </Field>
            <Button type="submit" className="w-full" loading={status === "submitting"} disabled={code.length !== 6}>
              Set new password
            </Button>
            {status === "error" ? <p className="text-xs text-red-600">{message}</p> : null}
            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  setStep("forgot");
                  setCode("");
                  setStatus("idle");
                  setMessage("");
                }}
                className="cursor-pointer font-semibold text-slate-700 hover:underline"
              >
                Change email
              </button>
              <button
                type="button"
                onClick={() => void handleResend()}
                disabled={resending || resendCooldown > 0}
                className="cursor-pointer font-semibold text-primary-700 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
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

        <p className="mt-5 text-center text-[11px] text-slate-400">
          <Link href="/" className="hover:underline">
            Back to EmpiricLab
          </Link>
        </p>
      </div>
    </div>
  );
}
