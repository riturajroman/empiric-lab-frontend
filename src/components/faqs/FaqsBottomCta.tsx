import {
  Clock,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import HashScrollLink from "@/components/ui/HashScrollLink";
import { CONTACT_FORM_HREF } from "@/lib/contact-href";

export default function FaqsBottomCta() {
  return (
    <section className="relative overflow-hidden py-14 sm:py-18 lg:py-20">
      <div className="container">
        {/* Main CTA Card */}
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#0B1B33] via-[#0D2447] to-[#143B73] p-8 text-white shadow-2xl sm:p-12 lg:p-16">
          {/* Ambient Glows */}
          <div
            className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-primary-700/20 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-secondary-500/15 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative z-10 mx-auto max-w-3xl text-center">
            {/* Eyebrow Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 backdrop-blur-md">
              <Sparkles className="size-3.5 text-secondary-300" />
              <span className="text-xs font-bold uppercase tracking-wider text-secondary-300">
                Can&apos;t Find What You&apos;re Looking For?
              </span>
            </div>

            {/* High Contrast, Crystal Clear Heading */}
            <h2 className="mt-5 font-heading text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-4xl">
              Still Have Questions? Our Learning Advisors Are Here to Help.
            </h2>

            {/* Crystal Clear Subtitle in text-slate-200 */}
            <p className="mt-4 text-base leading-relaxed text-slate-200 sm:text-lg">
              Get personalized guidance on the right certification roadmap,
              upcoming cohort dates, group discounts, or custom enterprise
              training.
            </p>

            {/* Direct Action Button */}
            <div className="mt-8 flex justify-center">
              <HashScrollLink
                href={CONTACT_FORM_HREF}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-secondary-700 px-9 py-4 font-heading text-sm font-bold text-white shadow-lg shadow-secondary-700/30 transition-all duration-200 hover:bg-[#d84313] hover:shadow-xl active:scale-[0.98] sm:w-auto"
              >
                <MessageSquare className="size-4.5" strokeWidth={2.2} />
                <span>Submit an Enquiry</span>
              </HashScrollLink>
            </div>

            {/* 3 Trust Guarantees */}
            <div className="mt-10 grid grid-cols-1 gap-4 border-t border-white/15 pt-8 sm:grid-cols-3 sm:gap-6">
              <div className="flex items-center justify-center gap-2.5 text-xs text-slate-300 sm:text-sm">
                <Clock className="size-4 shrink-0 text-secondary-400" />
                <span>Response within 1 Business Day</span>
              </div>
              <div className="flex items-center justify-center gap-2.5 text-xs text-slate-300 sm:text-sm">
                <Users className="size-4 shrink-0 text-secondary-400" />
                <span>1-on-1 Certified guidance</span>
              </div>
              <div className="flex items-center justify-center gap-2.5 text-xs text-slate-300 sm:text-sm">
                <ShieldCheck className="size-4 shrink-0 text-secondary-400" />
                <span>100% Confidential & No spam</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
