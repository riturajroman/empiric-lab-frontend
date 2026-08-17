import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import CounsellingCtaBanner from "@/components/shared/CounsellingCtaBanner";
import RelatedUpcomingWebinars from "@/components/webinars/RelatedUpcomingWebinars";
import WebinarDetailBody from "@/components/webinars/WebinarDetailBody";
import WebinarDetailHero from "@/components/webinars/WebinarDetailHero";
import {
  getRelatedUpcomingWebinars,
  getUpcomingWebinarBySlug,
  getUpcomingWebinarSlugs,
  getWebinarsListingData,
} from "@/data/webinars";
import { JsonLd } from "@/components/seo/JsonLd";
import { seoToMetadata } from "@/lib/seo";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://empiriclab.in").replace(/\/$/, "");

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const slugs = await getUpcomingWebinarSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getUpcomingWebinarBySlug(slug);
  if (!data) return { title: "Webinars | Empiric" };

  return seoToMetadata(data.seo, {
    title: `${data.title} | Empiric Management Solutions`,
    description: data.description,
    canonicalPath: `/resources/webinars/${slug}`,
  });
}

export default async function WebinarDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [data, related, listing] = await Promise.all([
    getUpcomingWebinarBySlug(slug),
    getRelatedUpcomingWebinars(slug),
    getWebinarsListingData(),
  ]);
  if (listing.comingSoon.enabled) redirect("/resources/webinars");
  if (!data) notFound();

  // Event schema (plan Section 8A) — from the same `data` already rendered below.
  const eventJsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: data.title,
    description: data.description,
    startDate: data.startsAt,
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location: { "@type": "VirtualLocation", url: `${SITE_URL}/resources/webinars/${slug}` },
    organizer: { "@type": "Organization", name: "Empiric Management Solutions", url: SITE_URL },
    performer: { "@type": "Person", name: data.speaker.name },
    ...(data.isFree ? { offers: { "@type": "Offer", price: "0", priceCurrency: "INR", url: `${SITE_URL}/resources/webinars/${slug}` } } : {}),
  };

  return (
    <>
      <JsonLd data={eventJsonLd} />
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <WebinarDetailHero data={data} />
        <WebinarDetailBody data={data} />
        <RelatedUpcomingWebinars
          webinars={related}
          eyebrow={listing.relatedEyebrow}
          heading={listing.relatedHeading}
          subtext={listing.relatedSubtext}
        />
        <CounsellingCtaBanner data={listing.cta} />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
