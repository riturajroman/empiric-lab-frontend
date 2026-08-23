import type { Metadata } from "next";
import Link from "next/link";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "Our Community | Empiric Management Solutions",
  description:
    "Join the Empiric community of 50,000+ Agile practitioners, learners, alumni, and industry leaders.",
};

export default function OurCommunityPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <section className="bg-[#EEF5FF] py-12 lg:py-16">
          <div className="container">
            <Breadcrumbs
              items={[
                { id: "home", label: "Home", href: "/", isHome: true },
                { id: "our-community", label: "Our Community" },
              ]}
            />
            <div className="mt-6 max-w-3xl">
              <span className="inline-flex rounded-full bg-secondary-700/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-secondary-700">
                Network & Connect
              </span>
              <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-[#0B1B33] sm:text-4xl lg:text-5xl">
                Our Community
              </h1>
              <p className="mt-4 text-base leading-7 text-[#475569] sm:text-lg">
                Connect with peers, participate in study groups, join monthly meetup chapters, and grow your Agile career with like-minded professionals.
              </p>
            </div>
          </div>
        </section>

        <section className="py-16 sm:py-20 lg:py-24">
          <div className="container">
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center sm:p-12 lg:p-16">
              <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-secondary-700/10 text-secondary-700">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
              <h2 className="mt-6 font-heading text-2xl font-bold text-slate-900 sm:text-3xl">
                Community Hub — Coming Soon
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm text-slate-500 sm:text-base">
                We are building our dedicated community portal with discussion forums, study rooms, and local chapters.
              </p>
              <div className="mt-8 flex justify-center gap-4">
                <Link
                  href="/meetups"
                  className="rounded-full bg-secondary-700 px-6 py-3 font-heading text-sm font-bold text-white shadow-md transition hover:brightness-105"
                >
                  Explore Meetups
                </Link>
                <Link
                  href="/webinars"
                  className="rounded-full border border-slate-300 bg-white px-6 py-3 font-heading text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  Upcoming Webinars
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
