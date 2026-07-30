"use client";

import Image from "next/image";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock } from "lucide-react";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { ApiRequestError } from "@/lib/api";
import { Button, Field, Input } from "@/components/admin/ui";

const DEFAULT_RESEND_COOLDOWN = 30;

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
  const { requestOtp, resendOtp, verifyOtp, logout } = useAdminAuth();

  const [step, setStep] = useState<"request" | "verify">("request");
  const [email, setEmail] = useState("");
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

  async function handleRequest(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setMessage("");
    try {
      const result = await requestOtp({ email: email.trim() });
      setEmail(result.email || email.trim());
      setExpiresInMinutes(result.expiresInMinutes ?? 5);
      startCooldown(result.resendCooldownSeconds);
      setStep("verify");
      setStatus("idle");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof ApiRequestError ? err.message : "Something went wrong.");
      const retry = retryAfterFromError(err);
      if (retry) startCooldown(retry);
    }
  }

  async function handleVerify(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setMessage("");
    try {
      const user = await verifyOtp({ email: email.trim(), code });
      if (user.role !== "SUPER_ADMIN" && user.role !== "VIEW_ADMIN") {
        await logout();
        setStatus("error");
        setMessage("This account doesn't have admin access. Contact a Super Admin if this is unexpected.");
        return;
      }
      router.replace(searchParams.get("next") || "/admin/dashboard");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof ApiRequestError ? err.message : "Invalid or expired code.");
    }
  }

  async function handleResend() {
    if (resendCooldown > 0 || resending) return;
    setResending(true);
    setMessage("");
    try {
      const result = await resendOtp({ email: email.trim() });
      setEmail(result.email || email.trim());
      setExpiresInMinutes(result.expiresInMinutes ?? 5);
      startCooldown(result.resendCooldownSeconds);
      setStatus("success");
      setMessage("A new code has been sent.");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof ApiRequestError ? err.message : "Could not resend code.");
      const retry = retryAfterFromError(err);
      if (retry) startCooldown(retry);
    } finally {
      setResending(false);
    }
  }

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
          <p className="text-xs text-slate-500">Super Admin and View Admin access only</p>
        </div>

        {step === "request" ? (
          <form className="mt-6 flex flex-col gap-4" onSubmit={handleRequest}>
            <Field label="Email" required>
              <Input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@empiriclab.in"
              />
            </Field>
            <Button type="submit" className="w-full" loading={status === "submitting"}>
              Send code
            </Button>
            {status === "error" ? <p className="text-xs text-red-600">{message}</p> : null}
          </form>
        ) : (
          <form className="mt-6 flex flex-col gap-4" onSubmit={handleVerify}>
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
              Verify & sign in
            </Button>
            {status === "error" ? <p className="text-xs text-red-600">{message}</p> : null}
            {status === "success" ? <p className="text-xs text-emerald-600">{message}</p> : null}

            <div className="flex items-center justify-between gap-3 text-xs">
              <button
                type="button"
                onClick={() => {
                  setStep("request");
                  setCode("");
                  setStatus("idle");
                  setMessage("");
                  setResendCooldown(0);
                }}
                className="cursor-pointer font-semibold text-slate-500 hover:underline"
              >
                Use a different email
              </button>
              <button
                type="button"
                onClick={handleResend}
                disabled={resendCooldown > 0 || resending}
                className="cursor-pointer font-semibold text-primary-700 hover:underline disabled:cursor-not-allowed disabled:text-slate-400 disabled:no-underline"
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
      </div>
    </div>
  );
}
