import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import PageHeroSection from "@/components/page-hero/PageHeroSection";
import ReferenceBooksExplorer from "@/components/reference-books/ReferenceBooksExplorer";
import CounsellingCtaBanner from "@/components/shared/CounsellingCtaBanner";
import {
  getReferenceBooksHeroData,
  getReferenceBooksListingData,
} from "@/data/reference-books";
import { seoToMetadata } from "@/lib/seo";
import ResourceComingSoonView from "@/components/resources/ResourceComingSoonView";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const listing = await getReferenceBooksListingData();
  return seoToMetadata(listing.seo, {
    title: "Reference Books | Empiric Management Solutions",
    description:
      listing.explorer.description ||
      "Explore expert-curated reference books and reading guides to elevate your career and skills.",
    canonicalPath: "/resources/reference-books",
  });
}

export default async function ReferenceBooksPage() {
  const [hero, listing] = await Promise.all([
    getReferenceBooksHeroData(),
    getReferenceBooksListingData(),
  ]);

  if (listing.comingSoon.enabled) {
    return <ResourceComingSoonView comingSoon={listing.comingSoon} />;
  }

  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <PageHeroSection data={hero} />
        <ReferenceBooksExplorer data={listing} />
        <CounsellingCtaBanner data={listing.cta} />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
