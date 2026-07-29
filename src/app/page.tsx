import type { Metadata } from "next";
import ClientLogosSection from "@/components/home/ClientLogosSection";
import ContactBar from "@/components/home/ContactBar";
import CoursesSection from "@/components/home/CoursesSection";
import ExpertsSection from "@/components/home/ExpertsSection";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import HeroSection from "@/components/home/HeroSection";
import SiteMaintenance from "@/components/home/SiteMaintenance";
import StatsSection from "@/components/home/StatsSection";
import TeamSection from "@/components/home/TeamSection";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import TrainingPartnersSection from "@/components/home/TrainingPartnersSection";
import WhoWeAreSection from "@/components/home/WhoWeAreSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { getHomeSeo, getPublicHome } from "@/data/home";
import { seoStructuredData, seoToMetadata } from "@/lib/seo";

/** Fresh CMS on every request — admin edits must appear immediately. */
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getHomeSeo();
  return seoToMetadata(seo, {
    title: seo.title,
    description: seo.description,
    canonicalPath: seo.canonicalUrl || "/",
    ogType: seo.ogType || "website",
    imageUrl: seo.ogImageUrl,
  });
}

export default async function HomePage() {
  const [home, seo] = await Promise.all([getPublicHome(), getHomeSeo()]);
  const customJsonLd = seoStructuredData(seo);

  if (!home) {
    return (
      <>
        {customJsonLd ? <JsonLd data={customJsonLd} /> : null}
        <Header />
        <main className="flex flex-1 flex-col">
          <SiteMaintenance />
        </main>
        <Footer />
        <ContactBar />
      </>
    );
  }

  return (
    <>
      {customJsonLd ? <JsonLd data={customJsonLd} /> : null}
      <Header />
      <main className="flex-1">
        <HeroSection />
        <ClientLogosSection />
        <WhoWeAreSection />
        <CoursesSection />
        <StatsSection />
        <TeamSection />
        <ExpertsSection />
        <TestimonialsSection />
        <TrainingPartnersSection />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
