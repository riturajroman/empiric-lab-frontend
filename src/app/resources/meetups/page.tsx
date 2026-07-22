import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import PageHeroSection from "@/components/page-hero/PageHeroSection";
import MeetupHighlightsSection from "@/components/meetups/MeetupHighlightsSection";
import { MeetupsWhySection } from "@/components/meetups/MeetupsSections";
import UpcomingMeetupsSection from "@/components/meetups/UpcomingMeetupsSection";
import CounsellingCtaBanner from "@/components/shared/CounsellingCtaBanner";
import RelatedUpcomingWebinars from "@/components/webinars/RelatedUpcomingWebinars";
import { getMeetupsListingData } from "@/data/meetups";
import { getResourcePageData } from "@/data/resource";
import { getWebinarsListingData } from "@/data/webinars";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getResourcePageData("meetups");
  return {
    title: `${data?.resource.label ?? "Meetups"} | Empiric Management Solutions`,
    description: data?.subtext,
  };
}

export default async function MeetupsPage() {
  const [hero, listing, webinars] = await Promise.all([
    getResourcePageData("meetups"),
    getMeetupsListingData(),
    getWebinarsListingData(),
  ]);

  if (!hero) return null;

  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <PageHeroSection data={hero} />
        <MeetupsWhySection data={listing.why} />
        <UpcomingMeetupsSection
          heading={listing.upcomingHeading}
          subtext={listing.upcomingSubtext}
          events={listing.upcoming}
        />
        <MeetupHighlightsSection
          heading={listing.highlightsHeading}
          subtext={listing.highlightsSubtext}
          highlights={listing.highlights}
        />
        <RelatedUpcomingWebinars
          webinars={webinars.upcoming}
          eyebrow="Live Online"
          heading={listing.webinarsHeading}
          subtext={listing.webinarsSubtext}
        />
        <CounsellingCtaBanner data={listing.cta} />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
