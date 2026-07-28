import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import InnerBlogBodySection from "@/components/innerblog/InnerBlogBodySection";
import InnerBlogHero from "@/components/innerblog/InnerBlogHero";
import InnerBlogRecommended from "@/components/innerblog/InnerBlogRecommended";
import { getInnerBlogPageData, getInnerBlogSlugs } from "@/data/innerblog";
import { JsonLd } from "@/components/seo/JsonLd";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://empiriclab.in").replace(/\/$/, "");

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const slugs = await getInnerBlogSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getInnerBlogPageData(slug);
  if (!data) return { title: "Blog | Empiric" };

  return {
    title: `${data.article.title} | Empiric`,
    description: data.hero.description,
  };
}

export default async function InnerBlogPage({ params }: PageProps) {
  const { slug } = await params;
  const data = await getInnerBlogPageData(slug);
  if (!data) notFound();

  // Article/BlogPosting schema (plan Section 8A) — from the same `data.article` fields already rendered below.
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: data.article.title,
    description: data.hero.description,
    image: `${SITE_URL}${data.article.featuredImage}`,
    author: { "@type": "Person", name: data.article.authorName },
    publisher: { "@type": "Organization", name: "Empiric Management Solutions", logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png` } },
    mainEntityOfPage: `${SITE_URL}/blog/${slug}`,
  };

  return (
    <>
      <JsonLd data={articleJsonLd} />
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
