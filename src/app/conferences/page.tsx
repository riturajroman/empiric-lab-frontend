import type { Metadata } from "next";
import Link from "next/link";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "Conferences | Empiric Management Solutions",
  description:
    "Join global Agile, Scrum, and enterprise leadership summits hosted by Empiric.",
};

export default function ConferencesPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <section className="bg-[#EEF5FF] py-12 lg:py-16">
          <div className="container">
            <Breadcrumbs
              items={[
                { id: "home", label: "Home", href: "/", isHome: true },
                { id: "conferences", label: "Conferences" },
              ]}
            />
            <div className="mt-6 max-w-3xl">
              <span className="inline-flex rounded-full bg-secondary-700/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-secondary-700">
                Global Summits & Events
              </span>
              <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-[#0B1B33] sm:text-4xl lg:text-5xl">
                Conferences & Summits
              </h1>
              <p className="mt-4 text-base leading-7 text-[#475569] sm:text-lg">
                Bringing together global thought leaders, enterprise executives, and Agile practitioners for keynote talks, panel discussions, and hands-on masterclasses.
              </p>
            </div>
          </div>
        </section>

        <section className="py-16 sm:py-20 lg:py-24">
          <div className="container">
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center sm:p-12 lg:p-16">
              <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-secondary-700/10 text-secondary-700">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
                  <path d="M6 6h10" />
                  <path d="M6 10h10" />
                </svg>
              </div>
              <h2 className="mt-6 font-heading text-2xl font-bold text-slate-900 sm:text-3xl">
                Upcoming Summits — Coming Soon
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm text-slate-500 sm:text-base">
                We are finalizing the dates and keynote lineup for the next Empiric Global Agile Leadership Summit.
              </p>
              <div className="mt-8 flex justify-center gap-4">
                <Link
                  href="/webinars"
                  className="rounded-full bg-secondary-700 px-6 py-3 font-heading text-sm font-bold text-white shadow-md transition hover:brightness-105"
                >
                  Attend Webinars
                </Link>
                <Link
                  href="/contact-us"
                  className="rounded-full border border-slate-300 bg-white px-6 py-3 font-heading text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  Sponsor an Event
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
