import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import PageHeroSection from "@/components/page-hero/PageHeroSection";
import CounsellingCtaBanner from "@/components/shared/CounsellingCtaBanner";
import RecordedWebinarsSection from "@/components/webinars/RecordedWebinarsSection";
import UpcomingWebinarsSection from "@/components/webinars/UpcomingWebinarsSection";
import WebinarWhyChooseSection from "@/components/webinars/WebinarWhyChooseSection";
import { getWebinarsHeroData, getWebinarsListingData } from "@/data/webinars";
import { seoToMetadata } from "@/lib/seo";
import ResourceComingSoonView from "@/components/resources/ResourceComingSoonView";

export async function generateMetadata(): Promise<Metadata> {
  const listing = await getWebinarsListingData();
  return seoToMetadata(listing.seo, {
    title: "Webinars | Empiric Management Solutions",
    description:
      "Live and on-demand webinars led by industry practitioners and certified trainers.",
    canonicalPath: "/resources/webinars",
  });
}

export default async function WebinarsPage() {
  const [hero, listing] = await Promise.all([
    getWebinarsHeroData(),
    getWebinarsListingData(),
  ]);

  if (!hero) return null;
  if (listing.comingSoon.enabled) {
    return <ResourceComingSoonView comingSoon={listing.comingSoon} />;
  }

  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <PageHeroSection data={hero} />
        <WebinarWhyChooseSection
          eyebrow={listing.whyEyebrow}
          heading={listing.whyHeading}
          subtext={listing.whySubtext}
          reasons={listing.whyReasons}
        />
        <UpcomingWebinarsSection
          eyebrow={listing.upcomingEyebrow}
          heading={listing.upcomingHeading}
          subtext={listing.upcomingSubtext}
          webinars={listing.upcoming}
          initialCount={listing.upcomingInitialCount}
        />
        <RecordedWebinarsSection
          eyebrow={listing.recordedEyebrow}
          heading={listing.recordedHeading}
          subtext={listing.recordedSubtext}
          webinars={listing.recorded}
        />
        <CounsellingCtaBanner data={listing.cta} />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
