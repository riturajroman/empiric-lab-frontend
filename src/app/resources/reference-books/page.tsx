import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import PageHeroSection from "@/components/page-hero/PageHeroSection";
import ReferenceBooksExplorer from "@/components/reference-books/ReferenceBooksExplorer";
import CounsellingCtaBanner from "@/components/shared/CounsellingCtaBanner";
import RelatedUpcomingWebinars from "@/components/webinars/RelatedUpcomingWebinars";
import { getReferenceBooksListingData } from "@/data/reference-books";
import { getResourcePageData } from "@/data/resource";
import { getWebinarsListingData } from "@/data/webinars";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getResourcePageData("reference-books");
  return {
    title: `${data?.resource.label ?? "Reference Books"} | Empiric Management Solutions`,
    description: data?.subtext,
  };
}

export default async function ReferenceBooksPage() {
  const [hero, listing, webinars] = await Promise.all([
    getResourcePageData("reference-books"),
    getReferenceBooksListingData(),
    getWebinarsListingData(),
  ]);

  if (!hero) return null;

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
