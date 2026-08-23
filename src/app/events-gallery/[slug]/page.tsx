import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import InnerEventBodySection from "@/components/innerevent/InnerEventBodySection";
import InnerEventHero from "@/components/innerevent/InnerEventHero";
import InnerEventRecommended from "@/components/innerevent/InnerEventRecommended";
import { getInnerEventPageData } from "@/data/innerevent";
import { JsonLd } from "@/components/seo/JsonLd";
import { seoStructuredData, seoToMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://empiriclab.in"
).replace(/\/$/, "");

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getInnerEventPageData(slug);
  if (!data) return { title: "Events Gallery | Empiric" };

  return seoToMetadata(data.seo, {
    title: `${data.article.title} | Empiric`,
    description: data.hero.description,
    canonicalPath: `/events-gallery/${slug}`,
    ogType: "article",
    imageUrl: data.article.featuredImage,
  });
}

export default async function InnerEventPage({ params }: PageProps) {
  const { slug } = await params;
  const data = await getInnerEventPageData(slug);
  if (!data) notFound();

  const customJsonLd = seoStructuredData(data.seo);
  const eventJsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: data.article.title,
    description: data.hero.description,
    image: data.article.featuredImage.startsWith("http")
      ? data.article.featuredImage
      : `${SITE_URL}${data.article.featuredImage}`,
    location: {
      "@type": "Place",
      name: data.article.location,
      address: data.article.location,
    },
    organizer: {
      "@type": "Organization",
      name: "Empiric Management Solutions",
      url: SITE_URL,
    },
    mainEntityOfPage: `${SITE_URL}/events-gallery/${slug}`,
  };

  return (
    <>
      <JsonLd data={eventJsonLd} />
      {customJsonLd ? <JsonLd data={customJsonLd} /> : null}
      <Header />
      <main className="flex-1">
        <InnerEventHero data={data.hero} />
        <InnerEventBodySection data={data} />
        <InnerEventRecommended events={data.recommended} />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
