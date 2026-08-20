import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import InnerBlogBodySection from "@/components/innerblog/InnerBlogBodySection";
import InnerBlogHero from "@/components/innerblog/InnerBlogHero";
import InnerBlogRecommended from "@/components/innerblog/InnerBlogRecommended";
import { getInnerBlogPageData } from "@/data/innerblog";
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
  const data = await getInnerBlogPageData(slug);
  if (!data) return { title: "Blog | Empiric" };

  return seoToMetadata(data.seo, {
    title: `${data.article.title} | Empiric`,
    description: data.hero.description,
    canonicalPath: `/blog/${slug}`,
    ogType: "article",
    imageUrl: data.article.featuredImage,
  });
}

export default async function InnerBlogPage({ params }: PageProps) {
  const { slug } = await params;
  const data = await getInnerBlogPageData(slug);
  if (!data) notFound();

  const customJsonLd = seoStructuredData(data.seo);
  // Article/BlogPosting schema (plan Section 8A) — from the same `data.article` fields already rendered below.
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: data.article.title,
    description: data.hero.description,
    image: data.article.featuredImage.startsWith("http")
      ? data.article.featuredImage
      : `${SITE_URL}${data.article.featuredImage}`,
    author: { "@type": "Person", name: data.article.authorName },
    publisher: {
      "@type": "Organization",
      name: "Empiric Management Solutions",
      logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png` },
    },
    mainEntityOfPage: `${SITE_URL}/blog/${slug}`,
  };

  return (
    <>
      <JsonLd data={articleJsonLd} />
      {customJsonLd ? <JsonLd data={customJsonLd} /> : null}
      <Header />
      <main className="flex-1">
        <InnerBlogHero data={data.hero} />
        <InnerBlogBodySection data={data} />
        <InnerBlogRecommended data={data.recommended} />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
