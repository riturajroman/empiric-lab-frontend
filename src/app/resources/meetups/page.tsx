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
import {
  getMeetupsHeroData,
  getMeetupsListingData,
} from "@/data/meetups";
import { getWebinarsListingData } from "@/data/webinars";
import { seoToMetadata } from "@/lib/seo";
import ResourceComingSoonView from "@/components/resources/ResourceComingSoonView";

export async function generateMetadata(): Promise<Metadata> {
  const listing = await getMeetupsListingData();
  return seoToMetadata(listing.seo, {
    title: "Meetups | Empiric Management Solutions",
    description:
      listing.why.subtext ||
      "Attend community meetups designed for networking and practical knowledge exchange.",
    canonicalPath: "/resources/meetups",
  });
}

export default async function MeetupsPage() {
  const [hero, listing, webinars] = await Promise.all([
    getMeetupsHeroData(),
    getMeetupsListingData(),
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
        <MeetupsWhySection data={listing.why} />
        <UpcomingMeetupsSection
          eyebrow={listing.upcomingEyebrow}
          heading={listing.upcomingHeading}
          subtext={listing.upcomingSubtext}
          events={listing.upcoming}
        />
        <MeetupHighlightsSection
          eyebrow={listing.highlightsEyebrow}
          heading={listing.highlightsHeading}
          subtext={listing.highlightsSubtext}
          highlights={listing.highlights}
        />
        <RelatedUpcomingWebinars
          webinars={webinars.upcoming}
          eyebrow={listing.webinarsEyebrow}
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
