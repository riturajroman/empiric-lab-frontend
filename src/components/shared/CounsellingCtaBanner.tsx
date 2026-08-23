import Image from "next/image";
import HashScrollLink from "@/components/ui/HashScrollLink";
import { ChevronRight, Mail } from "lucide-react";
import { CONTACT_FORM_HREF } from "@/lib/contact-href";

export type CounsellingCtaData = {
  eyebrow: string;
  heading: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  imageAlt: string;
};

const DEFAULT_DATA: CounsellingCtaData = {
  eyebrow: "Got more questions? We've got answers.",
  heading: "Book Your Free Counselling Session Today.",
  ctaLabel: "Connect With Us",
  ctaHref: CONTACT_FORM_HREF,
  image: "/images/course-detail/gril-cta.png",
  imageAlt: "Learner ready to connect with a counsellor",
};

/**
 * Horizontal counselling CTA — layout matches the reference banner,
 * styled with Empiric brand blues + orange CTA.
 */
export default function CounsellingCtaBanner({
  data = {},
}: {
  data?: Partial<CounsellingCtaData>;
}) {
  const content: CounsellingCtaData = {
    eyebrow: data.eyebrow?.trim() || DEFAULT_DATA.eyebrow,
    heading: data.heading?.trim() || DEFAULT_DATA.heading,
    ctaLabel: data.ctaLabel?.trim() || DEFAULT_DATA.ctaLabel,
    ctaHref: CONTACT_FORM_HREF,
    image: data.image?.trim() || DEFAULT_DATA.image,
    imageAlt: data.imageAlt?.trim() || DEFAULT_DATA.imageAlt,
  };

  return (
    <section className="bg-[#F8F9FB] py-10 sm:py-12 lg:py-14">
      <div className="container">
        <div className="relative overflow-hidden rounded-[20px] bg-[#EEF5FF] shadow-[0_12px_36px_rgba(8,28,64,0.1)] sm:rounded-3xl">
          {/* Base brand wash */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 70% 90% at 12% 50%, rgba(29,89,171,0.14) 0%, transparent 55%), radial-gradient(ellipse 50% 80% at 90% 40%, rgba(234,78,26,0.08) 0%, transparent 50%)",
            }}
          />

          {/* Decorative pattern — bg.svg */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 w-[55%] bg-contain bg-left bg-no-repeat opacity-35 sm:opacity-45"
            style={{ backgroundImage: "url(/images/course-detail/bg.svg)" }}
          />

          {/* Accent motif — bg-new.svg */}
          <Image
            aria-hidden
            src="/images/course-detail/bg-new.svg"
            alt=""
            width={342}
            height={249}
            loading="eager"
            className="pointer-events-none absolute top-1/2 right-[-4%] z-0 hidden h-[130%] w-auto max-w-none -translate-y-1/2 object-contain opacity-40 lg:block"
          />

          <div className="relative z-10 flex flex-col items-center gap-6 px-5 py-8 sm:px-8 sm:py-9 lg:min-h-52 lg:flex-row lg:items-center lg:gap-8 lg:px-10 lg:py-0 xl:gap-10 xl:px-12">
            {/* Person + speech bubble */}
            <div className="relative shrink-0 pt-1 pl-1 sm:pl-2">
              {/* Float beside the shoulder — clear of the face */}
              <div
                aria-hidden
                className="absolute top-3 left-0 z-20 flex items-center gap-1.5 rounded-xl border border-white/90 bg-white px-2.5 py-2 shadow-[0_8px_20px_rgba(15,23,42,0.12)] sm:top-4"
              >
                <span className="inline-flex size-6 items-center justify-center rounded-md bg-secondary-700 text-white">
                  <Mail className="size-3.5" strokeWidth={2.4} />
                </span>
                <span className="flex flex-col gap-1">
                  <span className="h-1 w-8 rounded-full bg-[#FFD4C4]" />
                  <span className="h-1 w-6 rounded-full bg-[#FFD4C4]" />
                  <span className="h-1 w-7 rounded-full bg-[#FFD4C4]" />
                </span>
                {/* Soft pointer toward the person */}
                <span className="absolute -right-1.5 bottom-2 size-3 rotate-45 border-r border-b border-white/90 bg-white" />
              </div>

              <div className="relative ml-10 h-44 w-40 sm:ml-12 sm:h-52 sm:w-48 lg:h-56 lg:w-52">
                <Image
                  src={content.image}
                  alt={content.imageAlt}
                  fill
                  sizes="(min-width: 1024px) 208px, 192px"
                  className="object-contain object-bottom"
                />
              </div>
            </div>

            {/* Copy */}
            <div className="min-w-0 flex-1 text-center lg:py-8 lg:text-left">
              <p className="text-[11px] font-bold tracking-[0.14em] text-[#475569] uppercase sm:text-xs">
                {content.eyebrow}
              </p>
              <h2 className="mt-2 font-heading text-[22px] leading-tight font-bold tracking-tight text-[#0B1B33] sm:text-[26px] lg:text-[28px] xl:text-[30px]">
                {content.heading}
              </h2>
            </div>

            {/* CTA */}
            <div className="shrink-0 pb-1 lg:py-8">
              <HashScrollLink
                href={content.ctaHref}
                className="brand-gradient inline-flex items-center gap-1.5 rounded-lg px-6 py-3.5 text-[15px] font-bold text-white shadow-[0_8px_20px_rgba(253,51,31,0.28)] transition hover:brightness-105 sm:px-7 sm:text-base"
              >
                {content.ctaLabel}
                <ChevronRight className="size-4.5" strokeWidth={2.5} />
              </HashScrollLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
