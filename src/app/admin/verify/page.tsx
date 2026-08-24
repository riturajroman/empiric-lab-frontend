"use client";

import Image from "next/image";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Lock } from "lucide-react";
import { verifyAdminInvite } from "@/lib/auth-client";
import { ApiRequestError } from "@/lib/api";
import { Button, Field, Input } from "@/components/admin/ui";

export default function AdminVerifyPage() {
  return (
    <Suspense>
      <AdminVerifyForm />
    </Suspense>
  );
}

function AdminVerifyForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "error" | "done">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!token) {
      setStatus("error");
      setMessage("This invite link is missing or invalid.");
      return;
    }
    setStatus("submitting");
    setMessage("");
    try {
      await verifyAdminInvite({ email: email.trim(), token });
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof ApiRequestError ? err.message : "Could not verify this invite.");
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
          <p className="font-heading text-base font-bold text-slate-900">Verify admin portal</p>
          <p className="text-xs text-slate-500">Only the invited email can complete this step</p>
        </div>

        {status === "done" ? (
          <div className="mt-6">
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              Email verified. Check <span className="font-semibold">{email.trim()}</span> for your temporary password, then sign in.
            </p>
            <Link
              href="/admin/login"
              className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-xl bg-primary-700 text-sm font-bold text-white"
            >
              Go to admin login
            </Link>
          </div>
        ) : (
          <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
            <p className="text-sm text-slate-600">
              Enter the email address this invite was sent to. A different email cannot verify this link.
            </p>
            <Field label="Invited email" required>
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
              Verify admin portal
            </Button>
            {status === "error" ? <p className="text-xs text-red-600">{message}</p> : null}
            {!token ? <p className="text-xs text-red-600">This invite link is missing a token. Use the link from your email.</p> : null}
          </form>
        )}
      </div>
    </div>
  );
}
