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
import { getHomeSeo, getPublicHome } from "@/data/home";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getHomeSeo();
  const robots =
    seo.robotsIndex === false || seo.robotsFollow === false
      ? {
          index: seo.robotsIndex !== false,
          follow: seo.robotsFollow !== false,
        }
      : undefined;

  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: seo.canonicalUrl || "/" },
    robots,
    openGraph: {
      title: seo.ogTitle,
      description: seo.ogDescription,
      url: seo.canonicalUrl || "/",
      type: (seo.ogType as "website") || "website",
    },
    twitter: {
      card: (seo.twitterCard as "summary_large_image") || "summary_large_image",
      title: seo.twitterTitle || seo.ogTitle,
      description: seo.twitterDescription || seo.ogDescription,
    },
  };
}

export default async function HomePage() {
  const home = await getPublicHome();

  if (!home) {
    return (
      <>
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
