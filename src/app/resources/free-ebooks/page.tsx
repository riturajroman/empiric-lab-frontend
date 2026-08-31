import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import PageHeroSection from "@/components/page-hero/PageHeroSection";
import EbooksExplorer from "@/components/ebooks/EbooksExplorer";
import CounsellingCtaBanner from "@/components/shared/CounsellingCtaBanner";
import {
  getEbooksHeroData,
  getEbooksListingData,
} from "@/data/ebooks";
import { seoToMetadata } from "@/lib/seo";
import ResourceComingSoonView from "@/components/resources/ResourceComingSoonView";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const listing = await getEbooksListingData();
  return seoToMetadata(listing.seo, {
    title: "Free E-Books | Empiric Management Solutions",
    description:
      listing.explorer.description ||
      "Explore expert-curated free e-books that support certification prep and long-term skill growth.",
    canonicalPath: "/resources/free-ebooks",
  });
}

export default async function FreeEbooksPage() {
  const [hero, listing] = await Promise.all([
    getEbooksHeroData(),
    getEbooksListingData(),
  ]);

  if (listing.comingSoon.enabled) {
    return <ResourceComingSoonView comingSoon={listing.comingSoon} />;
  }

  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <PageHeroSection data={hero} />
        <EbooksExplorer data={listing} />
        <CounsellingCtaBanner data={listing.cta} />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
