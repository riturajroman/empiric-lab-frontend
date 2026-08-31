import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import PageHeroSection from "@/components/page-hero/PageHeroSection";
import FreeToolsExplorer from "@/components/free-tools/FreeToolsExplorer";
import CounsellingCtaBanner from "@/components/shared/CounsellingCtaBanner";
import {
  getFreeToolsHeroData,
  getFreeToolsListingData,
} from "@/data/free-tools-and-techniques";
import { seoToMetadata } from "@/lib/seo";
import ResourceComingSoonView from "@/components/resources/ResourceComingSoonView";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const listing = await getFreeToolsListingData();
  return seoToMetadata(listing.seo, {
    title: "Free Tools & Techniques | Empiric Management Solutions",
    description:
      listing.explorer.description ||
      "Explore expert-curated free templates, tools, and techniques that support delivery excellence and continuous improvement.",
    canonicalPath: "/resources/free-tools-and-techniques",
  });
}

export default async function FreeToolsAndTechniquesPage() {
  const [hero, listing] = await Promise.all([
    getFreeToolsHeroData(),
    getFreeToolsListingData(),
  ]);

  if (listing.comingSoon.enabled) {
    return <ResourceComingSoonView comingSoon={listing.comingSoon} />;
  }

  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <PageHeroSection data={hero} />
        <FreeToolsExplorer data={listing} />
        <CounsellingCtaBanner data={listing.cta} />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
