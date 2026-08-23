import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import ExpertsSection from "@/components/home/ExpertsSection";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Our Experts | Empiric Management Solutions",
  description:
    "Meet Empiric's global faculty of accredited trainers, enterprise Agile coaches, and industry practitioners.",
};

export default function OurExpertsPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <section className="bg-[#EEF5FF] py-12 lg:py-16">
          <div className="container">
            <Breadcrumbs
              items={[
                { id: "home", label: "Home", href: "/", isHome: true },
                { id: "our-experts", label: "Our Experts" },
              ]}
            />
            <div className="mt-6 max-w-3xl">
              <span className="inline-flex rounded-full bg-secondary-700/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-secondary-700">
                World-Class Faculty
              </span>
              <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-[#0B1B33] sm:text-4xl lg:text-5xl">
                Our Experts
              </h1>
              <p className="mt-4 text-base leading-7 text-[#475569] sm:text-lg">
                Learn from certified practitioners with 20+ years of real-world
                implementation experience across Fortune 500 enterprises.
              </p>
            </div>
          </div>
        </section>

        <ExpertsSection />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
