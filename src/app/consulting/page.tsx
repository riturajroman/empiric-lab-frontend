import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import ConsultingArchitectureSection from "@/components/consulting/ConsultingArchitectureSection";
import { ConsultingEnquiryProvider } from "@/components/consulting/ConsultingEnquiryProvider";
import ConsultingFrameworkSection from "@/components/consulting/ConsultingFrameworkSection";
import ConsultingHeroSection from "@/components/consulting/ConsultingHeroSection";
import ConsultingMethodologySection from "@/components/consulting/ConsultingMethodologySection";
import ConsultingOutcomesSection from "@/components/consulting/ConsultingOutcomesSection";
import ConsultingServiceCards from "@/components/consulting/ConsultingServiceCards";
import ConsultingServicesTiles from "@/components/consulting/ConsultingServicesTiles";
import ConsultingValueProposition from "@/components/consulting/ConsultingValueProposition";
import ConsultingWorkshopSection from "@/components/consulting/ConsultingWorkshopSection";
import { getConsultingPageData } from "@/data/consulting";

export const metadata: Metadata = {
  title: "Consulting | Empiric Management Solutions",
  description:
    "Reinvent SAP transformation with Business AI, intelligent integration, and scaled agile delivery.",
};

export default async function ConsultingPage() {
  const data = await getConsultingPageData();

  return (
    <>
      <Header />
      <ConsultingEnquiryProvider>
        <main className="flex-1">
          <ConsultingHeroSection data={data.hero} />
          <ConsultingValueProposition data={data.valueProposition} />
          <ConsultingServicesTiles data={data.servicesTiles} />
          <ConsultingMethodologySection data={data.methodology} />
          <ConsultingArchitectureSection data={data.architecture} />
          <ConsultingOutcomesSection data={data.outcomes} />
          <ConsultingServiceCards data={data.serviceCards} />
          <ConsultingFrameworkSection data={data.framework} />
          <ConsultingWorkshopSection data={data.workshop} />
        </main>
      </ConsultingEnquiryProvider>
      <Footer />
      <ContactBar />
    </>
  );
}
