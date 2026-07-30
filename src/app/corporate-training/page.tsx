import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import CorporateBuiltAroundSection from "@/components/corporate/CorporateBuiltAroundSection";
import CorporateHeroSection from "@/components/corporate/CorporateHeroSection";
import CorporateProcessSection from "@/components/corporate/CorporateProcessSection";
import CorporateProgramsSection from "@/components/corporate/CorporateProgramsSection";
import CorporateStatsBar from "@/components/corporate/CorporateStatsBar";
import CorporateTrustBar from "@/components/corporate/CorporateTrustBar";
import CorporateWhyChooseUsSection from "@/components/corporate/CorporateWhyChooseUsSection";
import CorporateTrainingLeadSection from "@/components/corporate/CorporateTrainingLeadSection";
import { getCorporatePageData } from "@/data/corporate";

export const metadata: Metadata = {
  title: "Corporate Training | Empiric Management Solutions",
  description:
    "Customized corporate training solutions that upskill teams, boost organizational performance, and accelerate growth at scale.",
};

export default async function CorporateTrainingPage() {
  const data = await getCorporatePageData();

  return (
    <>
      <Header />
      <main className="flex-1">
        <CorporateHeroSection data={data.hero} />
        <CorporateStatsBar stats={data.stats} />
        <CorporateWhyChooseUsSection data={data.whyChooseUs} />
        <CorporateTrustBar items={data.trustBar} />
        <CorporateProgramsSection data={data.programs} />
        <CorporateProcessSection data={data.process} />
        <CorporateBuiltAroundSection data={data.builtAround} />
        <CorporateTrainingLeadSection />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
