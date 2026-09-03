"use client";

import Image from "next/image";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, GraduationCap, Loader2 } from "lucide-react";
import { verifyUserInvite } from "@/lib/auth-client";
import { ApiRequestError } from "@/lib/api";
import { Button, Field, Input } from "@/components/admin/ui";

export default function UserVerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-slate-50">
          <Loader2 className="size-8 animate-spin text-primary-700" />
        </div>
      }
    >
      <UserVerifyForm />
    </Suspense>
  );
}

function UserVerifyForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const initialEmail = searchParams.get("email") ?? "";
  const [email, setEmail] = useState(initialEmail);
  const [status, setStatus] = useState<"idle" | "submitting" | "error" | "done">("idle");
  const [message, setMessage] = useState("");
  const [credentialsEmailed, setCredentialsEmailed] = useState(false);

  useEffect(() => {
    // Auto-verify if token is provided in URL
    if (!token) return;
    let cancelled = false;

    async function autoVerify() {
      setStatus("submitting");
      setMessage("");
      try {
        const res = await verifyUserInvite({ token, email: initialEmail || undefined });
        if (cancelled) return;
        setCredentialsEmailed(res.credentialsEmailed);
        setStatus("done");
      } catch (err) {
        if (cancelled) return;
        setStatus("error");
        setMessage(err instanceof ApiRequestError ? err.message : "Could not verify this link.");
      }
    }

    autoVerify();

    return () => {
      cancelled = true;
    };
  }, [token, initialEmail]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!token) {
      setStatus("error");
      setMessage("This verification link is missing or invalid.");
      return;
    }
    setStatus("submitting");
    setMessage("");
    try {
      const res = await verifyUserInvite({ email: email.trim(), token });
      setCredentialsEmailed(res.credentialsEmailed);
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof ApiRequestError ? err.message : "Could not verify this link.");
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="flex items-center gap-3">
          <Image src="/images/footer/logo.png" alt="EmpiricLab" width={120} height={40} className="h-9 w-auto" priority />
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-700/10 text-primary-700">
            <GraduationCap className="size-5" strokeWidth={2} />
          </span>
        </div>
        <div className="mt-4">
          <h1 className="font-heading text-lg font-bold text-slate-900">Course Enrolment Verification</h1>
          <p className="text-xs text-slate-500">Verify your email to activate your learner dashboard</p>
        </div>

        {status === "done" ? (
          <div className="mt-6 flex flex-col gap-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="size-5 shrink-0 text-emerald-600 mt-0.5" />
                <div className="text-sm">
                  <p className="font-bold text-emerald-950">Email Verified Successfully!</p>
                  <p className="mt-1 text-emerald-800">
                    Your account and course enrollment are now active.
                    {credentialsEmailed ? (
                      <> We have sent your temporary login credentials to your email address.</>
                    ) : null}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <Link
                href="/user-dashboard"
                className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-primary-700 text-sm font-bold text-white transition hover:brightness-110"
              >
                Go to My Dashboard
              </Link>
              <Link
                href="/user-dashboard/login"
                className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Sign In With Password
              </Link>
            </div>
          </div>
        ) : (
          <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
            <p className="text-sm text-slate-600">
              Confirm your registered email address to verify your account and access your assigned courses.
            </p>
            <Field label="Registered Email" required>
              <Input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email id"
              />
            </Field>
            <Button type="submit" className="w-full" loading={status === "submitting"} disabled={!token}>
              {status === "submitting" ? "Verifying..." : "Verify & Activate Enrolment"}
            </Button>
            {status === "error" ? <p className="text-xs text-red-600">{message}</p> : null}
            {!token ? (
              <p className="text-xs text-red-600">
                This verification link is missing a token. Please use the link provided in your email.
              </p>
            ) : null}
          </form>
        )}
      </div>
    </div>
  );
}
