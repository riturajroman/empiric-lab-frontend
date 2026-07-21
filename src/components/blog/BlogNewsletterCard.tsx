"use client";

import { useState } from "react";
import type { BlogNewsletter } from "@/types/blog";

export default function BlogNewsletterCard({ data }: { data: BlogNewsletter }) {
  const [email, setEmail] = useState("");

  return (
    <div className="rounded-2xl bg-[#E8EEF5] p-5 sm:p-6">
      <h3 className="font-heading text-lg font-bold text-[#0A192F]">{data.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{data.description}</p>

      <form
        className="mt-4 flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
        }}
      >
        <label className="sr-only" htmlFor="blog-newsletter-email">
          Email
        </label>
        <input
          id="blog-newsletter-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={data.placeholder}
          className="h-11 w-full rounded-xl border border-white bg-white px-4 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-primary-700"
        />
        <button
          type="submit"
          className="h-11 w-full cursor-pointer rounded-xl bg-[#0A192F] text-sm font-bold text-white transition hover:bg-[#132944]"
        >
          {data.buttonLabel}
        </button>
      </form>
    </div>
  );
}
