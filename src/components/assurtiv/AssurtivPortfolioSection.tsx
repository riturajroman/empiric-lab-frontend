"use client";

import Image from "next/image";
import HashScrollLink from "@/components/ui/HashScrollLink";
import { CONTACT_FORM_HREF } from "@/lib/contact-href";
import {
  TrendingUp,
  Lock,
  Users,
  FlaskConical,
  GraduationCap,
  Leaf,
  ArrowUpRight,
} from "lucide-react";

export type AssurtivProduct = {
  id: string;
  category: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  features?: string[];
};

const PRODUCTS: AssurtivProduct[] = [
  {
    id: "aigrc",
    category: "GOVERNANCE",
    title: "Assurtiv AIGRC",
    description:
      "ISO, NIST, CERT-In, RBI, SEBI — one platform, one source of truth.",
    icon: TrendingUp,
    features: [
      "Continuous Control Monitoring (CCM)",
      "Multi-standard unified cross-mapping",
      "Automated evidence collection pipelines",
    ],
  },
  {
    id: "privacyops",
    category: "DPDP",
    title: "Assurtiv PrivacyOps.ai",
    description:
      "Find every file with personal data. Generate RoPA, risks and controls automatically.",
    icon: Lock,
    features: [
      "Automated PII data discovery & classification",
      "Dynamic RoPA & Consent Management",
      "Full alignment with India DPDP Act, 2023 & GDPR",
    ],
  },
  {
    id: "client-governance",
    category: "VCISO / MSSP",
    title: "Assurtiv Client Governance",
    description:
      "Manage 5 clients or 50 from a single screen — the operating system for consultancies.",
    icon: Users,
    features: [
      "Multi-tenant client compliance management",
      "White-labeled client portals & status reports",
      "Standardized security posture playbooks",
    ],
  },
  {
    id: "qualityops",
    category: "EQMS",
    title: "Assurtiv QualityOps.ai",
    description:
      "21 CFR Part 11 as the foundation, not a feature. Audit-ready from day one.",
    icon: FlaskConical,
    features: [
      "Electronic signatures & immutable audit logs",
      "CAPA, change control & deviation workflows",
      "Life sciences & pharma compliance readiness",
    ],
  },
  {
    id: "lms",
    category: "TRAINING",
    title: "Assurtiv LMS.ai",
    description:
      "Compliance training native inside governance — evidence flows straight into controls.",
    icon: GraduationCap,
    features: [
      "Role-based automated training triggers",
      "Direct evidence sync to audit controls",
      "AI-generated micro-learning & assessments",
    ],
  },
  {
    id: "esgops",
    category: "ESG",
    title: "Assurtiv ESGOps.ai",
    description:
      "EcoVadis tells you your score. ESGOps.ai builds the engine to improve it.",
    icon: Leaf,
    features: [
      "Carbon accounting & Scope 1/2/3 tracking",
      "BRSR & EcoVadis alignment engine",
      "Supply chain sustainability assessment",
    ],
  },
];

export default function AssurtivPortfolioSection() {
  return (
    <section
      id="portfolio"
      className="relative bg-slate-50/60 py-16 sm:py-24 lg:py-28"
    >
      {/* Decorative background grid pattern */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] bg-size-[24px_24px] opacity-60"
        aria-hidden
      />

      <div className="container relative z-10">
        {/* Header Block matching the screenshot */}
        <div className="max-w-3xl">
          {/* Logo */}
          <div className="relative h-10 w-40 sm:h-12 sm:w-48">
            <Image
              src="/assurtiv-logo/green-and-dark-text-logo.png"
              alt="Assurtiv"
              fill
              sizes="(max-width: 640px) 160px, 192px"
              className="object-contain object-left"
            />
          </div>

          {/* Subtitle with green dash bar */}
          <div className="mt-6 flex items-center gap-3">
            <span className="h-0.5 w-7 rounded-full bg-[#10B981]" aria-hidden />
            <span className="font-heading text-xs sm:text-sm font-bold tracking-widest text-[#10B981] uppercase">
              THE PORTFOLIO
            </span>
          </div>

          {/* Main heading */}
          <h2 className="mt-4 font-heading text-2xl font-bold tracking-tight text-[#0B1B33] sm:text-3xl lg:text-4xl">
            Each product solves a distinct compliance or governance problem.
          </h2>

          <p className="mt-3 text-sm text-slate-600 sm:text-base leading-relaxed">
            Unified intelligence across regulatory compliance, data privacy,
            consulting ops, life sciences quality, training, and sustainability.
          </p>
        </div>

        {/* 6 Products Grid (2 columns on desktop matching screenshot) */}
        <div className="mt-12 grid gap-6 sm:gap-8 md:grid-cols-2">
          {PRODUCTS.map((product) => {
            const Icon = product.icon;

            return (
              <div
                key={product.id}
                className="group relative flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)] transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400/60 hover:shadow-[0_16px_36px_-8px_rgba(16,185,129,0.15)]"
              >
                <div>
                  {/* Top row: Icon and subtle arrow */}
                  <div className="flex items-start justify-between">
                    <div className="flex size-13 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100/80 transition-colors duration-300 group-hover:bg-emerald-500 group-hover:text-white">
                      <Icon className="size-6.5" />
                    </div>

                    <HashScrollLink
                      href={CONTACT_FORM_HREF}
                      className="inline-flex size-9 items-center justify-center rounded-full bg-slate-50 text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-600"
                      aria-label={`Contact us about ${product.title}`}
                    >
                      <ArrowUpRight className="size-4" />
                    </HashScrollLink>
                  </div>

                  {/* Category Tag */}
                  <p className="mt-5 text-xs font-bold tracking-widest text-emerald-600 uppercase">
                    {product.category}
                  </p>

                  {/* Product Title */}
                  <h3 className="mt-1.5 font-heading text-xl sm:text-2xl font-bold text-[#0B1B33] transition-colors group-hover:text-emerald-950">
                    {product.title}
                  </h3>

                  {/* Product Description */}
                  <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
                    {product.description}
                  </p>

                  {/* Feature Bullets */}
                  {product.features && (
                    <div className="mt-5 border-t border-slate-100 pt-4">
                      <ul className="space-y-2 text-xs sm:text-sm text-slate-500">
                        {product.features.map((feature, idx) => (
                          <li key={idx} className="flex items-center gap-2">
                            <span className="size-1.5 rounded-full bg-emerald-500 shrink-0" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Bottom Card Action */}
                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400">
                    EmpiricLab Implementation
                  </span>
                  <HashScrollLink
                    href={CONTACT_FORM_HREF}
                    className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800 transition"
                  >
                    <span>Contact Us</span>
                    <ArrowUpRight className="size-3.5" />
                  </HashScrollLink>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
