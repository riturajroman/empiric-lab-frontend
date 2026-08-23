import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import CareersHero from "@/components/careers/CareersHero";
import CareerApplicationForms from "@/components/careers/CareerApplicationForms";
import CareersClosingCta from "@/components/careers/CareersClosingCta";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Careers With Empiric | Join Our Global Faculty & Team",
  description:
    "Build your career with Empiric. Apply for onboarding as an Agile trainer, consultant, or explore high-impact roles across business and product teams.",
};

export default function CareersPage() {
  return (
    <>
      <Header />
      <main className="flex-1">
        <CareersHero />
        <CareerApplicationForms />
        <CareersClosingCta />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
