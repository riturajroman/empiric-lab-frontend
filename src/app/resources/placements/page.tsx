import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import PageHeroSection from "@/components/page-hero/PageHeroSection";
import PlacementProfileForm from "@/components/placements/PlacementProfileForm";
import PlacementSuccessStoriesSection from "@/components/placements/PlacementSuccessStoriesSection";
import PlacementWhySection from "@/components/placements/PlacementWhySection";
import CounsellingCtaBanner from "@/components/shared/CounsellingCtaBanner";
import LogoMarqueeSection from "@/components/shared/LogoMarqueeSection";
import RelatedUpcomingWebinars from "@/components/webinars/RelatedUpcomingWebinars";
import {
  getPlacementCourseOptions,
  getPlacementsHeroData,
  getPlacementsListingData,
} from "@/data/placements";
import { getWebinarsListingData } from "@/data/webinars";
import { seoToMetadata } from "@/lib/seo";
import ResourceComingSoonView from "@/components/resources/ResourceComingSoonView";

export async function generateMetadata(): Promise<Metadata> {
  const listing = await getPlacementsListingData();
  return seoToMetadata(listing.seo, {
    title: "Placements | Empiric Management Solutions",
    description:
      listing.why.subtext ||
      "Get guidance, visibility, and pathways that connect your training to career outcomes.",
    canonicalPath: "/resources/placements",
  });
}

export default async function PlacementsPage() {
  const [hero, listing, webinars, courses] = await Promise.all([
    getPlacementsHeroData(),
    getPlacementsListingData(),
    getWebinarsListingData(),
    getPlacementCourseOptions(),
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
        <PlacementWhySection data={listing.why} />
        <PlacementSuccessStoriesSection
          eyebrow={listing.stories.eyebrow}
          heading={listing.stories.heading}
          description={listing.stories.description}
          stories={listing.stories.items}
        />
        <LogoMarqueeSection
          logos={listing.partners.logos}
          eyebrow={listing.partners.eyebrow}
          heading={listing.partners.heading}
          ariaLabel="Placement partners"
        />
        <RelatedUpcomingWebinars
          webinars={webinars.upcoming}
          eyebrow="Live Learning"
          heading={listing.webinarsHeading}
          subtext={listing.webinarsSubtext}
        />
        <PlacementProfileForm courses={courses} />
        <CounsellingCtaBanner data={listing.cta} />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
