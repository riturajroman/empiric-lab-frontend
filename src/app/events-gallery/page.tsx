import type { Metadata } from "next";
import Link from "next/link";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "Events Gallery | Empiric Management Solutions",
  description:
    "Explore photos, workshops, corporate trainings, offline meetups, and conference moments from Empiric.",
};

export default function EventsGalleryPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <section className="bg-[#EEF5FF] py-12 lg:py-16">
          <div className="container">
            <Breadcrumbs
              items={[
                { id: "home", label: "Home", href: "/", isHome: true },
                { id: "events-gallery", label: "Events Gallery" },
              ]}
            />
            <div className="mt-6 max-w-3xl">
              <span className="inline-flex rounded-full bg-secondary-700/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-secondary-700">
                Memories & Moments
              </span>
              <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-[#0B1B33] sm:text-4xl lg:text-5xl">
                Events Gallery
              </h1>
              <p className="mt-4 text-base leading-7 text-[#475569] sm:text-lg">
                Glimpses into our in-person classroom workshops, corporate training sessions, community meetups, and international conferences.
              </p>
            </div>
          </div>
        </section>

        <section className="py-16 sm:py-20 lg:py-24">
          <div className="container">
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center sm:p-12 lg:p-16">
              <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-secondary-700/10 text-secondary-700">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                  <circle cx="9" cy="9" r="2" />
                  <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                </svg>
              </div>
              <h2 className="mt-6 font-heading text-2xl font-bold text-slate-900 sm:text-3xl">
                Photo & Video Gallery — Coming Soon
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm text-slate-500 sm:text-base">
                We are curating high-definition photos and highlights from our latest global workshops and training batches.
              </p>
              <div className="mt-8 flex justify-center gap-4">
                <Link
                  href="/meetups"
                  className="rounded-full bg-secondary-700 px-6 py-3 font-heading text-sm font-bold text-white shadow-md transition hover:brightness-105"
                >
                  Join Upcoming Meetups
                </Link>
                <Link
                  href="/contact-us"
                  className="rounded-full border border-slate-300 bg-white px-6 py-3 font-heading text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  Book Corporate Training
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
