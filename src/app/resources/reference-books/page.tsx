import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import PageHeroSection from "@/components/page-hero/PageHeroSection";
import ReferenceBooksExplorer from "@/components/reference-books/ReferenceBooksExplorer";
import CounsellingCtaBanner from "@/components/shared/CounsellingCtaBanner";
import RelatedUpcomingWebinars from "@/components/webinars/RelatedUpcomingWebinars";
import {
  getReferenceBooksHeroData,
  getReferenceBooksListingData,
} from "@/data/reference-books";
import { getWebinarsListingData } from "@/data/webinars";
import { seoToMetadata } from "@/lib/seo";
import ResourceComingSoonView from "@/components/resources/ResourceComingSoonView";

export async function generateMetadata(): Promise<Metadata> {
  const listing = await getReferenceBooksListingData();
  return seoToMetadata(listing.seo, {
    title: "Reference Books | Empiric Management Solutions",
    description:
      listing.explorer.description ||
      "Explore expert-curated reference books that support certification prep and long-term skill growth.",
    canonicalPath: "/resources/reference-books",
  });
}

export default async function ReferenceBooksPage() {
  const [hero, listing, webinars] = await Promise.all([
    getReferenceBooksHeroData(),
    getReferenceBooksListingData(),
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
        <ReferenceBooksExplorer data={listing} />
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
