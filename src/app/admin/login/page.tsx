"use client";

import Image from "next/image";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock } from "lucide-react";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { ApiRequestError } from "@/lib/api";
import { Button, Field, Input } from "@/components/admin/ui";

const DEFAULT_RESEND_COOLDOWN = 30;

type Step = "login" | "setup" | "setup-otp" | "setup-done" | "forgot" | "forgot-otp";

export default function AdminLoginPage() {
  return (
    <Suspense>
      <AdminLoginForm />
    </Suspense>
  );
}

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    login,
    logout,
    requestSetupOtp,
    resendSetupOtp,
    verifySetupOtp,
    requestPasswordReset,
    resetPassword,
  } = useAdminAuth();

  const [step, setStep] = useState<Step>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "error" | "success">("idle");
  const [message, setMessage] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const [expiresInMinutes, setExpiresInMinutes] = useState(5);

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

  function retryAfterFromError(err: unknown): number | null {
    if (!(err instanceof ApiRequestError)) return null;
    const detail = err.details?.find((d) => d.field === "retryAfterSeconds");
    const n = detail ? Number(detail.issue) : NaN;
    return Number.isFinite(n) && n > 0 ? n : null;
  }

  function fail(err: unknown, fallback: string) {
    setStatus("error");
    setMessage(err instanceof ApiRequestError ? err.message : fallback);
    const retry = retryAfterFromError(err);
    if (retry) startCooldown(retry);
  }

  function go(next: Step) {
    setStep(next);
    setStatus("idle");
    setMessage("");
    setCode("");
  }

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setMessage("");
    try {
      const user = await login({ email: email.trim(), password });
      if (user.role !== "SUPER_ADMIN" && user.role !== "VIEW_ADMIN") {
        await logout();
        setStatus("error");
        setMessage("This account doesn't have admin access. Contact a Super Admin if this is unexpected.");
        return;
      }
      router.replace(searchParams.get("next") || "/admin/dashboard");
    } catch (err) {
      fail(err, "Invalid email or password.");
    }
  }

  async function handleSetupRequest(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setMessage("");
    try {
      const result = await requestSetupOtp({ email: email.trim() });
      setEmail(result.email || email.trim());
      setExpiresInMinutes(result.expiresInMinutes ?? 5);
      startCooldown(result.resendCooldownSeconds);
      setStep("setup-otp");
      setStatus("idle");
    } catch (err) {
      fail(err, "Could not send the verification code.");
      if (retryAfterFromError(err)) {
        setStep("setup-otp");
      }
    }
  }

  async function handleSetupVerify(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setMessage("");
    try {
      await verifySetupOtp({ email: email.trim(), code });
      setStep("setup-done");
      setStatus("idle");
    } catch (err) {
      fail(err, "Invalid or expired code.");
    }
  }

  async function handleSetupResend() {
    if (resendCooldown > 0 || resending) return;
    setResending(true);
    setMessage("");
    try {
      const result = await resendSetupOtp({ email: email.trim() });
      setEmail(result.email || email.trim());
      setExpiresInMinutes(result.expiresInMinutes ?? 5);
      startCooldown(result.resendCooldownSeconds);
      setStatus("success");
      setMessage("A new code has been sent.");
    } catch (err) {
      fail(err, "Could not resend code.");
    } finally {
      setResending(false);
    }
  }

  async function handleForgotRequest(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setMessage("");
    try {
      const result = await requestPasswordReset(email.trim());
      setExpiresInMinutes(result.expiresInMinutes ?? 5);
      startCooldown(result.resendCooldownSeconds);
      setStep("forgot-otp");
      setStatus("idle");
    } catch (err) {
      fail(err, "Could not send the verification code.");
    }
  }

  async function handleForgotReset(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setStatus("error");
      setMessage("Passwords do not match.");
      return;
    }
    setStatus("submitting");
    setMessage("");
    try {
      await resetPassword({ email: email.trim(), code, newPassword });
      setPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setCode("");
      setStep("login");
      setStatus("idle");
      setMessage("Password updated. Log in with your new password.");
    } catch (err) {
      fail(err, "Could not reset your password.");
    }
  }

  const subtitle =
    step === "login"
      ? "Sign in with email and password"
      : step === "setup" || step === "setup-otp"
        ? "Verify your email to receive a temporary password"
        : step === "setup-done"
          ? "Check your inbox"
          : "Reset your password";

  return (
    <div className="flex min-h-dvh items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="flex items-center gap-3">
          <Image src="/images/footer/logo.png" alt="EmpiricLab" width={120} height={40} className="h-9 w-auto" priority />
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-700/10 text-primary-700">
            <Lock className="size-4.5" strokeWidth={2} />
          </span>
        </div>
        <div className="mt-4">
          <p className="font-heading text-base font-bold text-slate-900">Admin sign in</p>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </div>

        {step === "login" ? (
          <form className="mt-6 flex flex-col gap-4" onSubmit={handleLogin}>
            <Field label="Email" required>
              <Input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email id"
              />
            </Field>
            <Field label="Password" required>
              <Input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
              />
            </Field>
            <button
              type="button"
              onClick={() => go("forgot")}
              className="cursor-pointer self-end text-xs font-semibold text-primary-700 hover:underline"
            >
              Forgot password?
            </button>
            <Button type="submit" className="w-full" loading={status === "submitting"}>
              Log in
            </Button>
            {message ? (
              <p className={`text-xs ${status === "error" ? "text-red-600" : "text-emerald-700"}`}>{message}</p>
            ) : null}
          </form>
        ) : null}

        {step === "setup" ? (
          <form className="mt-6 flex flex-col gap-4" onSubmit={handleSetupRequest}>
            <Field label="Email" required>
              <Input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email id"
              />
            </Field>
            <Button type="submit" className="w-full" loading={status === "submitting"}>
              Send verification code
            </Button>
            {status === "error" ? <p className="text-xs text-red-600">{message}</p> : null}
            <button type="button" onClick={() => go("login")} className="cursor-pointer text-center text-xs font-semibold text-slate-500 hover:underline">
              Back to login
            </button>
          </form>
        ) : null}

        {step === "setup-otp" ? (
          <form className="mt-6 flex flex-col gap-4" onSubmit={handleSetupVerify}>
            <p className="text-sm text-slate-600">
              We&apos;ve sent a 6-digit code to <span className="font-semibold text-slate-900">{email}</span>.
              It expires in {expiresInMinutes} minutes.
            </p>
            <Field label="One-time code" required>
              <Input
                required
                maxLength={6}
                inputMode="numeric"
                autoComplete="one-time-code"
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
            {status === "success" ? <p className="text-xs text-emerald-600">{message}</p> : null}
            <div className="flex items-center justify-between gap-3 text-xs">
              <button type="button" onClick={() => go("setup")} className="cursor-pointer font-semibold text-slate-500 hover:underline">
                Use a different email
              </button>
              <button
                type="button"
                onClick={() => void handleSetupResend()}
                disabled={resendCooldown > 0 || resending}
                className="cursor-pointer font-semibold text-primary-700 hover:underline disabled:cursor-not-allowed disabled:text-slate-400 disabled:no-underline"
              >
                {resending ? "Resending…" : resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}
              </button>
            </div>
          </form>
        ) : null}

        {step === "setup-done" ? (
          <div className="mt-6">
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              Check <span className="font-semibold">{email}</span> for your login email and temporary password, then sign in.
            </p>
            <Button type="button" className="mt-4 w-full" onClick={() => go("login")}>
              Back to login
            </Button>
          </div>
        ) : null}

        {step === "forgot" ? (
          <form className="mt-6 flex flex-col gap-4" onSubmit={handleForgotRequest}>
            <Field label="Email" required>
              <Input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email id"
              />
            </Field>
            <Button type="submit" className="w-full" loading={status === "submitting"}>
              Send verification code
            </Button>
            {status === "error" ? <p className="text-xs text-red-600">{message}</p> : null}
            <button type="button" onClick={() => go("login")} className="cursor-pointer text-center text-xs font-semibold text-slate-500 hover:underline">
              Back to login
            </button>
          </form>
        ) : null}

        {step === "forgot-otp" ? (
          <form className="mt-6 flex flex-col gap-4" onSubmit={handleForgotReset}>
            <p className="text-sm text-slate-600">
              Enter the code sent to <span className="font-semibold text-slate-900">{email}</span>, then choose a new password.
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
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </Field>
            <Field label="Confirm password" required>
              <Input
                type="password"
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </Field>
            <Button type="submit" className="w-full" loading={status === "submitting"} disabled={code.length !== 6}>
              Set new password
            </Button>
            {status === "error" ? <p className="text-xs text-red-600">{message}</p> : null}
            <button type="button" onClick={() => go("login")} className="cursor-pointer text-center text-xs font-semibold text-slate-500 hover:underline">
              Back to login
            </button>
          </form>
        ) : null}
      </div>
    </div>
  );
}
