import type { Metadata } from "next";
import Header from "@/components/home/Header";
import Footer from "@/components/home/Footer";
import ContactBar from "@/components/home/ContactBar";
import AssurtivHero from "@/components/assurtiv/AssurtivHero";
import AssurtivPortfolioSection from "@/components/assurtiv/AssurtivPortfolioSection";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Assurtiv Implementation & Solutions Portfolio | Empiric Management Solutions",
  description:
    "Explore Assurtiv's autonomous GRC and compliance suite: AIGRC, PrivacyOps.ai (DPDP), Client Governance, QualityOps.ai (EQMS), LMS.ai, and ESGOps.ai. End-to-end enterprise implementation and advisory by EmpiricLab.",
  openGraph: {
    title: "Assurtiv Implementation & Solutions Portfolio | EmpiricLab",
    description:
      "Autonomous compliance, data privacy, and governance software suite implemented by EmpiricLab.",
    url: "https://empiriclab.in/services/implementation/assurtiv",
  },
};

export default function AssurtivImplementationPage() {
  return (
    <>
      <Header />
      <main className="flex-1">
        <AssurtivHero />
        <AssurtivPortfolioSection />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
