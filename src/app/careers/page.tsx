import type { Metadata } from "next";
import Link from "next/link";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "Careers at Empiric | Empiric Management Solutions",
  description:
    "Build the future of Agile, tech education, and enterprise transformation with Empiric. Explore open positions.",
};

export default function CareersPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <section className="bg-[#EEF5FF] py-12 lg:py-16">
          <div className="container">
            <Breadcrumbs
              items={[
                { id: "home", label: "Home", href: "/", isHome: true },
                { id: "careers", label: "Careers at Empiric" },
              ]}
            />
            <div className="mt-6 max-w-3xl">
              <span className="inline-flex rounded-full bg-secondary-700/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-secondary-700">
                Join Our Team
              </span>
              <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-[#0B1B33] sm:text-4xl lg:text-5xl">
                Careers at Empiric
              </h1>
              <p className="mt-4 text-base leading-7 text-[#475569] sm:text-lg">
                We are always looking for passionate trainers, coaches, curriculum developers, and technology enthusiasts to join our mission.
              </p>
            </div>
          </div>
        </section>

        <section className="py-16 sm:py-20 lg:py-24">
          <div className="container">
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center sm:p-12 lg:p-16">
              <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-secondary-700/10 text-secondary-700">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="14" x="2" y="7" rx="2" ry="2" />
                  <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                </svg>
              </div>
              <h2 className="mt-6 font-heading text-2xl font-bold text-slate-900 sm:text-3xl">
                Open Positions — Coming Soon
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm text-slate-500 sm:text-base">
                We are preparing our career portal with open listings for Trainers, Coaches, Sales Specialists, and Developers.
              </p>
              <div className="mt-8 flex justify-center gap-4">
                <Link
                  href="/contact-us"
                  className="rounded-full bg-secondary-700 px-6 py-3 font-heading text-sm font-bold text-white shadow-md transition hover:brightness-105"
                >
                  Send Your Resume
                </Link>
                <Link
                  href="/about-us"
                  className="rounded-full border border-slate-300 bg-white px-6 py-3 font-heading text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  About Our Culture
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
