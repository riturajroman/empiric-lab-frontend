import type { Metadata } from "next";
import BlogLeadSection from "@/components/blog/BlogLeadSection";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import CorporateBuiltAroundSection from "@/components/corporate/CorporateBuiltAroundSection";
import CorporateHeroSection from "@/components/corporate/CorporateHeroSection";
import CorporateStatsBar from "@/components/corporate/CorporateStatsBar";
import CorporateTrustBar from "@/components/corporate/CorporateTrustBar";
import CorporateWhyChooseUsSection from "@/components/corporate/CorporateWhyChooseUsSection";
import { getBlogLeadData } from "@/data/blog";
import { getCorporatePageData } from "@/data/corporate";

export const metadata: Metadata = {
  title: "Corporate Training | Empiric Management Solutions",
  description:
    "Customized corporate training solutions that upskill teams, boost organizational performance, and accelerate growth at scale.",
};

export default async function CorporateTrainingPage() {
  const [data, lead] = await Promise.all([getCorporatePageData(), getBlogLeadData()]);

  return (
    <>
      <Header />
      <main className="flex-1">
        <CorporateHeroSection data={data.hero} />
        <CorporateStatsBar stats={data.stats} />
        <CorporateWhyChooseUsSection data={data.whyChooseUs} />
        <CorporateTrustBar items={data.trustBar} />
        <CorporateBuiltAroundSection data={data.builtAround} />
        <div id="drop-query" className="scroll-mt-24">
          <BlogLeadSection data={lead} />
        </div>
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
