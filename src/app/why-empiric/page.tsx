import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import WhyEmpiricHero from "@/components/why-empiric/WhyEmpiricHero";
import WhyEmpiricReasons from "@/components/why-empiric/WhyEmpiricReasons";
import WhyEmpiricPillars from "@/components/why-empiric/WhyEmpiricPillars";
import WhyEmpiricLeadConsultant from "@/components/why-empiric/WhyEmpiricLeadConsultant";
import WhyEmpiricApproach from "@/components/why-empiric/WhyEmpiricApproach";
import WhyEmpiricPromise from "@/components/why-empiric/WhyEmpiricPromise";

export const metadata: Metadata = {
  title: "Why Choose Empiric | Expertise. Experience. Impact.",
  description:
    "Discover why enterprises and ambitious leaders choose Empiric. Featuring NLP techniques, TBR interactive delivery, outcome-based Agile training, and enterprise consulting.",
  alternates: {
    canonical: "/why-empiric",
  },
  openGraph: {
    title: "Why Choose Empiric | Expertise. Experience. Impact.",
    description:
      "Renowned industry leadership, NLP-accelerated training delivery, and result-oriented consulting under one roof.",
    url: "/why-empiric",
    type: "website",
  },
};

export default function WhyEmpiricPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        {/* 1. Hero with Narrative, Focus Box, Stats, & Badges */}
        <WhyEmpiricHero />

        {/* 2. 6 Core Reasons To Choose Empiric (NLP, TBR, Outcome, Consulting, Non-IT Agile, Industry Expertise) */}
        <WhyEmpiricReasons />

        {/* 3. What Sets Empiric Apart: 5 Integrated Pillars Under One Roof */}
        <WhyEmpiricPillars />

        {/* 4. Lead Consultant Feature: Dr. Koti Reddy Bhavanam, Ph.D. */}
        <WhyEmpiricLeadConsultant />

        {/* 5. 4-Stage Pedagogical Approach: Learn -> Practice -> Apply -> Transform */}
        <WhyEmpiricApproach />

        {/* 6. Our Promise: 6 Core Values & The Empiric Creed Manifesto */}
        <WhyEmpiricPromise />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
