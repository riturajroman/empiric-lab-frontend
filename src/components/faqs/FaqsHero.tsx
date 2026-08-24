import { Sparkles } from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import SectionBadge from "@/components/ui/SectionBadge";

export default function FaqsHero() {
  return (
    <section className="relative overflow-hidden bg-linear-to-b from-[#EEF5FF] via-[#F3F7FD] to-[#F8F9FB] pt-8 pb-10 sm:pt-10 sm:pb-12 lg:pt-12 lg:pb-14">
      {/* Decorative ambient background glow */}
      <div
        className="pointer-events-none absolute top-0 left-1/2 h-95 w-175 -translate-x-1/2 -translate-y-1/3 rounded-full bg-linear-to-br from-primary-700/10 via-secondary-500/10 to-transparent blur-3xl"
        aria-hidden="true"
      />

      <div className="container relative z-10">
        {/* Breadcrumb Navigation */}
        <div className="mb-6">
          <Breadcrumbs
            items={[
              { id: "home", label: "Home", href: "/", isHome: true },
              { id: "faqs", label: "FAQs" },
            ]}
          />
        </div>

        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2">
            <SectionBadge
              variant="outline"
              className="border-[#1D59AB]/30 bg-white/90 text-[#1D59AB] shadow-2xs"
            >
              <Sparkles className="mr-1.5 size-3.5 text-secondary-700" />
              Help Center & Knowledge Base
            </SectionBadge>
          </div>

          <h1 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-[#0B1B33] sm:text-4xl lg:text-5xl">
            Frequently Asked <span className="text-secondary-700">Questions</span>
          </h1>

          <p className="mt-4 text-base leading-relaxed text-[#475569] sm:text-lg">
            Find clear, authoritative answers about our Agile & leadership courses, official certification exam vouchers, batch schedules, payment options, and enterprise solutions.
          </p>
        </div>
      </div>
    </section>
  );
}
