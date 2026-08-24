import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, GraduationCap, Home, Mic, Video } from "lucide-react";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "Podcasts | Empiric Management Solutions",
  description:
    "Listen to insights, conversations, and interviews on AI innovations, Agile leadership, SAFe, and modern enterprise transformation.",
};

export default function PodcastsPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <section className="bg-[#EEF5FF] py-12 lg:py-16">
          <div className="container">
            <Breadcrumbs
              items={[
                { id: "home", label: "Home", href: "/", isHome: true },
                { id: "podcasts", label: "Podcasts" },
              ]}
            />
            <div className="mt-6 max-w-3xl">
              <span className="inline-flex rounded-full bg-secondary-700/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-secondary-700">
                Audio & Video Conversations
              </span>
              <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-[#0B1B33] sm:text-4xl lg:text-5xl">
                Empiric Podcasts
              </h1>
              <p className="mt-4 text-base leading-7 text-[#475569] sm:text-lg">
                Conversations with AI leaders, Agile practitioners, and
                enterprise coaches discussing AI-driven leadership, modern
                delivery, and tech transformation.
              </p>
            </div>
          </div>
        </section>

        <section className="py-16 sm:py-20 lg:py-24">
          <div className="container">
            <div className="mx-auto max-w-7xl rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center sm:p-12 lg:p-16 shadow-sm">
              <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-secondary-700/10 text-secondary-700">
                <Mic className="size-8" />
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                Podcasts
              </span>
              <h2 className="mt-3 font-heading text-2xl font-bold text-slate-900 sm:text-3xl">
                No Podcasts Published Yet
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                We haven&apos;t published any podcast episodes yet. We are
                actively producing engaging episodes featuring industry pioneers
                discussing Generative AI, AI-powered agile workflows, cloud
                architecture, and leadership strategies. Stay tuned!
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                <Link
                  href="/"
                  className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-linear-to-r from-[#00438E] to-[#1D59AB] px-5 py-3 font-heading text-sm font-bold text-white shadow-[0_6px_18px_rgba(0,67,142,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_8px_24px_rgba(0,67,142,0.3)]"
                >
                  <Home className="size-4" />
                  Go to Home
                </Link>

                <Link
                  href="/#home-courses"
                  className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-linear-to-r from-[#EA4E1A] to-[#FD331F] px-5 py-3 font-heading text-sm font-bold text-white shadow-[0_6px_18px_rgba(234,78,26,0.25)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_8px_24px_rgba(234,78,26,0.35)]"
                >
                  <GraduationCap className="size-4" />
                  Explore Our Courses
                </Link>

                <Link
                  href="/webinars"
                  className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-linear-to-r from-[#0B1B33] to-[#1E293B] px-5 py-3 font-heading text-sm font-bold text-white shadow-[0_6px_18px_rgba(11,27,51,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_8px_24px_rgba(11,27,51,0.3)]"
                >
                  <Video className="size-4" />
                  Watch Webinars
                </Link>

                <Link
                  href="/blog"
                  className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-linear-to-r from-[#4F46E5] to-[#6366F1] px-5 py-3 font-heading text-sm font-bold text-white shadow-[0_6px_18px_rgba(79,70,229,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_8px_24px_rgba(79,70,229,0.3)]"
                >
                  <BookOpen className="size-4" />
                  Read Blogs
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
