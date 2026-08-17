import HashScrollLink from "@/components/ui/HashScrollLink";
import { CONTACT_FORM_HREF, toContactEnquiryHref } from "@/lib/contact-href";
import type { ResourceComingSoon } from "@/lib/resource-coming-soon";

/**
 * Standalone coming-soon block for resource listing pages.
 * Header/footer stay on the page; this replaces the hero and all inner content.
 */
export default function ResourceComingSoonSection({ comingSoon }: { comingSoon: ResourceComingSoon }) {
  const heading = comingSoon.heading.trim() || "Coming Soon";
  const subtext =
    comingSoon.subtext.trim() || "This page is being updated. Please check back shortly.";
  const ctaLabel = comingSoon.ctaLabel.trim() || "Contact Us";
  const ctaHref = toContactEnquiryHref(comingSoon.ctaHref.trim() || CONTACT_FORM_HREF);

  return (
    <section className="flex flex-1 items-center bg-[#F8F9FB] py-16 sm:py-20 lg:py-24">
      <div className="container">
        <div className="mx-auto max-w-2xl rounded-3xl border border-[#E8EEF5] bg-white px-6 py-12 text-center shadow-[0_8px_30px_rgba(15,23,42,0.06)] sm:px-10 sm:py-16">
          <p className="text-xs font-bold tracking-[0.16em] text-primary-700 uppercase sm:text-[13px]">
            Resources
          </p>
          <h1 className="mt-3 font-heading text-[28px] leading-tight font-bold tracking-tight text-[#0B1B33] sm:text-4xl">
            {heading}
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-base leading-7 text-[#64748B] sm:text-lg sm:leading-8">
            {subtext}
          </p>
          <HashScrollLink
            href={ctaHref}
            className="mt-8 inline-flex items-center justify-center rounded-lg bg-[#EA4E1A] px-6 py-3.5 text-sm font-bold text-white transition hover:brightness-105 sm:px-8 sm:text-base"
          >
            {ctaLabel}
          </HashScrollLink>
        </div>
      </div>
    </section>
  );
}
