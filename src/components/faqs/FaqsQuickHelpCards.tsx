import Link from "next/link";
import { ArrowRight, Building2, Compass, Headset } from "lucide-react";
import HashScrollLink from "@/components/ui/HashScrollLink";
import { CONTACT_FORM_HREF } from "@/lib/contact-href";

const HELP_CARDS = [
  {
    id: "courses",
    title: "Find Your Certification",
    desc: "Unsure whether SAFe®, PMP®, CSM®, or Disciplined Agile aligns best with your career goals?",
    ctaText: "Explore Courses",
    href: "/#home-courses",
    isHash: true,
    icon: Compass,
    accentColor: "from-blue-600 to-indigo-600",
    badge: "Learner Guidance",
  },
  {
    id: "corporate",
    title: "Enterprise & Team Upskilling",
    desc: "Upskilling a team of 5 to 500+? We co-design tailored cohorts with custom case studies & bulk discounts.",
    ctaText: "Corporate Solutions",
    href: "/corporate-training",
    isHash: false,
    icon: Building2,
    accentColor: "from-primary-700 to-primary-500",
    badge: "Enterprise L&D",
  },
  {
    id: "advisor",
    title: "Talk to a Learning Advisor",
    desc: "Need immediate clarity on exam vouchers, syllabus depth, schedule flexibility, or corporate invoices?",
    ctaText: "Submit an Enquiry",
    href: CONTACT_FORM_HREF,
    isHash: true,
    icon: Headset,
    accentColor: "from-secondary-700 to-secondary-500",
    badge: "Direct Support",
  },
];

export default function FaqsQuickHelpCards() {
  return (
    <section className="py-12 sm:py-16">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-secondary-700">
            Need More Assistance?
          </span>
          <h2 className="mt-2 font-heading text-2xl font-bold text-[#0B1B33] sm:text-3xl">
            Explore Dedicated Support Channels
          </h2>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {HELP_CARDS.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary-700/40 hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex size-12 items-center justify-center rounded-xl bg-linear-to-br ${card.accentColor} text-white shadow-xs transition-transform duration-300 group-hover:scale-105`}
                    >
                      <Icon className="size-6" strokeWidth={2} />
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-600">
                      {card.badge}
                    </span>
                  </div>

                  <h3 className="mt-5 font-heading text-lg font-bold text-[#0B1B33] group-hover:text-primary-700 transition-colors">
                    {card.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {card.desc}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  {card.isHash ? (
                    <HashScrollLink
                      href={card.href}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-secondary-700 transition hover:gap-2.5 hover:text-[#d84313]"
                    >
                      <span>{card.ctaText}</span>
                      <ArrowRight className="size-4" />
                    </HashScrollLink>
                  ) : (
                    <Link
                      href={card.href}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-primary-700 transition hover:gap-2.5 hover:text-secondary-700"
                    >
                      <span>{card.ctaText}</span>
                      <ArrowRight className="size-4" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
