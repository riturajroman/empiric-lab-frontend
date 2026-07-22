import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import PageHeroSection from "@/components/page-hero/PageHeroSection";
import CounsellingCtaBanner from "@/components/shared/CounsellingCtaBanner";
import RecordedWebinarsSection from "@/components/webinars/RecordedWebinarsSection";
import UpcomingWebinarsSection from "@/components/webinars/UpcomingWebinarsSection";
import WebinarWhyChooseSection from "@/components/webinars/WebinarWhyChooseSection";
import { getResourcePageData } from "@/data/resource";
import { getWebinarsListingData } from "@/data/webinars";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getResourcePageData("webinars");
  return {
    title: `${data?.resource.label ?? "Webinars"} | Empiric Management Solutions`,
    description: data?.subtext,
  };
}

export default async function WebinarsPage() {
  const [hero, listing] = await Promise.all([
    getResourcePageData("webinars"),
    getWebinarsListingData(),
  ]);

  if (!hero) return null;

  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <PageHeroSection data={hero} />
        <WebinarWhyChooseSection
          heading={listing.whyHeading}
          subtext={listing.whySubtext}
          reasons={listing.whyReasons}
        />
        <UpcomingWebinarsSection
          heading={listing.upcomingHeading}
          subtext={listing.upcomingSubtext}
          webinars={listing.upcoming}
          initialCount={listing.upcomingInitialCount}
        />
        <RecordedWebinarsSection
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
