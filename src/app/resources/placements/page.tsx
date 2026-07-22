import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import PageHeroSection from "@/components/page-hero/PageHeroSection";
import PlacementSuccessStoriesSection from "@/components/placements/PlacementSuccessStoriesSection";
import PlacementWhySection from "@/components/placements/PlacementWhySection";
import CounsellingCtaBanner from "@/components/shared/CounsellingCtaBanner";
import RelatedUpcomingWebinars from "@/components/webinars/RelatedUpcomingWebinars";
import { getPlacementsListingData } from "@/data/placements";
import { getResourcePageData } from "@/data/resource";
import { getWebinarsListingData } from "@/data/webinars";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getResourcePageData("placements");
  return {
    title: `${data?.resource.label ?? "Placements"} | Empiric Management Solutions`,
    description: data?.subtext,
  };
}

export default async function PlacementsPage() {
  const [hero, listing, webinars] = await Promise.all([
    getResourcePageData("placements"),
    getPlacementsListingData(),
    getWebinarsListingData(),
  ]);

  if (!hero) return null;

  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <PageHeroSection data={hero} />
        <PlacementWhySection data={listing.why} />
        <PlacementSuccessStoriesSection
          heading={listing.stories.heading}
          description={listing.stories.description}
          stories={listing.stories.items}
        />
        <RelatedUpcomingWebinars
          webinars={webinars.upcoming}
          eyebrow="Live Learning"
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
