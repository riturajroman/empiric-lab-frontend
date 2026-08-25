import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import ResourceComingSoonSection from "@/components/resources/ResourceComingSoonSection";
import { getReferenceBooksListingData } from "@/data/reference-books";
import { seoToMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const listing = await getReferenceBooksListingData();
  return seoToMetadata(listing.seo, {
    title: "Reference Books | Empiric Management Solutions",
    description:
      listing.explorer.description ||
      "Explore expert-curated reference books and reading guides.",
    canonicalPath: "/resources/reference-books",
  });
}

export default async function ReferenceBooksPage() {
  return (
    <>
      <Header />
      <main className="flex flex-1 flex-col bg-[#F8F9FB]">
        <ResourceComingSoonSection
          comingSoon={{
            enabled: true,
            heading: "Reference Books — Coming Soon",
            subtext:
              "We're curating a fresh collection of practitioner reference books and reading guides. Check back soon!",
            ctaLabel: "Notify Me",
            ctaHref: "/contact-us",
          }}
        />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
