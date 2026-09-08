"use client";

import Image from "next/image";
import Link from "next/link";
import HashScrollLink from "@/components/ui/HashScrollLink";
import { CONTACT_FORM_HREF } from "@/lib/contact-href";
import { ArrowRight, Sparkles, CheckCircle2 } from "lucide-react";

export default function AssurtivHero() {
  return (
    <section className="relative overflow-hidden bg-[#070F1E] py-16 text-white sm:py-24 lg:py-28">
      {/* Ambient background glow & radial gradient mesh */}
      <div
        className="pointer-events-none absolute -top-40 -right-40 size-137.5 rounded-full bg-emerald-500/15 blur-[120px]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-40 -left-40 size-137.5 rounded-full bg-secondary-700/10 blur-[130px]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,185,129,0.12),rgba(255,255,255,0))]"
        aria-hidden
      />

      <div className="container relative z-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-8">
          <ol className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-400 sm:text-sm">
            <li>
              <Link href="/" className="transition hover:text-white">
                Home
              </Link>
            </li>
            <li aria-hidden="true" className="text-slate-600">
              /
            </li>
            <li>
              <span className="text-slate-400">Services</span>
            </li>
            <li aria-hidden="true" className="text-slate-600">
              /
            </li>
            <li>
              <span className="text-slate-400">Implementation</span>
            </li>
            <li aria-hidden="true" className="text-slate-600">
              /
            </li>
            <li className="font-semibold text-emerald-400" aria-current="page">
              Assurtiv
            </li>
          </ol>
        </nav>

        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Left Column: Heading & Value Prop */}
          <div className="lg:col-span-7">
            {/* Partnership Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-400 backdrop-blur-md sm:text-sm">
              <Sparkles className="size-4 shrink-0 text-emerald-400" />
              <span>Official Implementation & Advisory Partner</span>
            </div>

            {/* Main Headline */}
            <h1 className="mt-6 font-heading text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.15] lg:text-6xl">
              Next-Gen Autonomous{" "}
              <span className="bg-linear-to-r from-emerald-400 via-teal-300 to-emerald-200 bg-clip-text text-transparent">
                GRC & Compliance
              </span>
            </h1>

            {/* Subtitle */}
            <p className="mt-6 max-w-2xl text-base text-slate-300 sm:text-lg sm:leading-relaxed">
              Accelerate continuous governance, automated data privacy, and
              audit readiness with Assurtiv’s AI-powered software suite —
              seamlessly deployed, integrated, and supported end-to-end by
              EmpiricLab.
            </p>

            {/* Key Value Points */}
            <div className="mt-8 flex flex-wrap gap-y-3 gap-x-6 text-sm text-slate-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-4.5 text-emerald-400" />
                <span>One Source of Truth for Audits</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-4.5 text-emerald-400" />
                <span>Continuous Automated RoPA & DPDP</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-4.5 text-emerald-400" />
                <span>Enterprise Integration by EmpiricLab</span>
              </div>
            </div>

            {/* CTA */}
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <HashScrollLink
                href={CONTACT_FORM_HREF}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-500 px-8 py-3.5 font-heading text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/25 transition duration-300 hover:bg-emerald-400 hover:shadow-emerald-400/35 active:scale-98"
              >
                <span>Contact Us</span>
                <ArrowRight className="size-4.5" />
              </HashScrollLink>
            </div>
          </div>

          {/* Right Column: Hero Brand Showcase Card */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md rounded-3xl border border-emerald-500/20 bg-linear-to-b from-slate-900/90 to-slate-950/90 p-8 shadow-2xl backdrop-blur-xl">
              {/* Decorative Corner Glow */}
              <div
                className="pointer-events-none absolute -top-12 -right-12 size-36 rounded-full bg-emerald-400/20 blur-2xl"
                aria-hidden
              />

              {/* Logo Box */}
              <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
                <div className="relative h-16 w-56 sm:h-20 sm:w-64">
                  <Image
                    src="/assurtiv-logo/white-text-logo.png"
                    alt="Assurtiv Logo"
                    fill
                    sizes="(max-width: 640px) 220px, 260px"
                    className="object-contain"
                    priority
                  />
                </div>
                <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
                  <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Compliance & Governance Intelligence
                </div>
              </div>

              {/* Quick Spec Highlights */}
              <div className="mt-6 space-y-3.5 text-xs text-slate-300">
                <div className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-2.5">
                  <span className="text-slate-400">Coverage</span>
                  <span className="font-semibold text-white">
                    ISO, NIST, DPDP, 21 CFR 11, ESG
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-2.5">
                  <span className="text-slate-400">Deployment</span>
                  <span className="font-semibold text-emerald-400">
                    Turnkey Cloud / Hybrid
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-2.5">
                  <span className="text-slate-400">Implementation Lead</span>
                  <span className="font-semibold text-white">
                    EmpiricLab Certified Team
                  </span>
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-dashed border-emerald-500/30 bg-emerald-950/20 p-3.5 text-center text-xs text-emerald-300">
                🚀 Faster time-to-compliance with pre-built frameworks and
                automated continuous controls.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
