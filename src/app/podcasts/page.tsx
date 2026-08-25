import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import PageHeroSection from "@/components/page-hero/PageHeroSection";
import CounsellingCtaBanner from "@/components/shared/CounsellingCtaBanner";
import ResourceComingSoonView from "@/components/resources/ResourceComingSoonView";
import { getPodcastsHeroData, getPodcastsListingData } from "@/data/podcasts";
import { PodcastsExplorer } from "@/components/podcasts/PodcastsExplorer";
import { seoToMetadata } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const listing = await getPodcastsListingData();
  return seoToMetadata(listing.seo, {
    title: "Podcasts & Conversations | Empiric Management Solutions",
    description:
      listing.explorer.description ||
      "Conversations with AI leaders, Agile practitioners, and enterprise coaches discussing modern delivery, leadership, and tech transformation.",
    canonicalPath: "/podcasts",
  });
}

export default async function PodcastsPage() {
  const [hero, listing] = await Promise.all([
    getPodcastsHeroData(),
    getPodcastsListingData(),
  ]);

  if (listing.comingSoon.enabled) {
    return <ResourceComingSoonView comingSoon={listing.comingSoon} />;
  }

  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <PageHeroSection data={hero} />
        <PodcastsExplorer data={listing} />
        <CounsellingCtaBanner data={listing.cta} />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
