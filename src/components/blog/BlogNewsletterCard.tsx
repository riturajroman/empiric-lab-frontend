"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { useTurnstile } from "@/hooks/useTurnstile";
import { ApiRequestError } from "@/lib/api";
import { submitLead } from "@/lib/leads";
import { useToast } from "@/components/admin/Toast";
import type { BlogNewsletter } from "@/types/blog";

export default function BlogNewsletterCard({ data }: { data: BlogNewsletter }) {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const pathname = usePathname();
  const turnstile = useTurnstile();
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;
    setStatus("submitting");
    setStatusMessage("");
    try {
      const turnstileToken = await turnstile.execute();
      await submitLead({
        source: "NEWSLETTER",
        email,
        payload: { page: pathname },
        turnstileToken,
      });
      setStatus("success");
      setStatusMessage("You're subscribed!");
      toast.success("You're subscribed!");
      setEmail("");
    } catch (err) {
      setStatus("error");
      const msg = err instanceof ApiRequestError ? err.message : "Something went wrong. Please try again.";
      setStatusMessage(msg);
      toast.error(msg);
    } finally {
      turnstile.reset();
    }
  }

  return (
    <div className="rounded-2xl bg-[#E8EEF5] p-5 sm:p-6">
      <h3 className="font-heading text-lg font-bold text-[#0A192F]">{data.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{data.description}</p>

      <form className="mt-4 flex flex-col gap-3" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor="blog-newsletter-email">
          Email
        </label>
        <input
          id="blog-newsletter-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={data.placeholder}
          className="h-11 w-full rounded-xl border border-white bg-white px-4 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-primary-700"
        />
        <button
          type="submit"
          disabled={status === "submitting"}
          className="h-11 w-full cursor-pointer rounded-xl bg-[#0A192F] text-sm font-bold text-white transition hover:bg-[#132944] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {status === "submitting" ? "Submitting…" : data.buttonLabel}
        </button>
        {statusMessage ? (
          <p className={`text-xs ${status === "error" ? "text-red-600" : "text-green-700"}`}>
            {statusMessage}
          </p>
        ) : null}
        {turnstile.node}
      </form>
    </div>
  );
}
