"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock } from "lucide-react";
import { useUserAuth } from "@/contexts/UserAuthContext";
import { ApiRequestError } from "@/lib/api";
import { Button, Field, Input } from "@/components/admin/ui";

export default function UserDashboardLoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { requestOtp, verifyOtp, logout } = useUserAuth();

  const [step, setStep] = useState<"request" | "verify">("request");
  const [form, setForm] = useState({ name: "", email: "" });
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleRequest(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setMessage("");
    try {
      await requestOtp({ name: form.name, email: form.email });
      setStep("verify");
      setStatus("idle");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof ApiRequestError ? err.message : "Something went wrong.");
    }
  }

  async function handleVerify(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setMessage("");
    try {
      const user = await verifyOtp({ email: form.email, code, name: form.name });
      if (user.role !== "USER") {
        await logout();
        setStatus("error");
        setMessage("This login is for learner accounts. Admins should use the Admin Panel instead.");
        return;
      }
      router.replace(searchParams.get("next") || "/user-dashboard");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof ApiRequestError ? err.message : "Invalid or expired code.");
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
            <p className="text-xs text-slate-500">Sign in to your learner account</p>
          </div>
        </div>

        {step === "request" ? (
          <form className="mt-6 flex flex-col gap-4" onSubmit={handleRequest}>
            <Field label="Name" required>
              <Input
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Your full name"
              />
            </Field>
            <Field label="Email" required>
              <Input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="you@company.com"
              />
            </Field>
            <Button type="submit" className="w-full" loading={status === "submitting"}>
              Get OTP
            </Button>
            {status === "error" ? <p className="text-xs text-red-600">{message}</p> : null}
          </form>
        ) : (
          <form className="mt-6 flex flex-col gap-4" onSubmit={handleVerify}>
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
              Verify & sign in
            </Button>
            {status === "error" ? <p className="text-xs text-red-600">{message}</p> : null}
            <button
              type="button"
              onClick={() => {
                setStep("request");
                setCode("");
                setStatus("idle");
                setMessage("");
              }}
              className="cursor-pointer text-center text-xs font-semibold text-slate-500 hover:underline"
            >
              Use a different email
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
