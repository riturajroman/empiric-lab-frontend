import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import InnerBlogBodySection from "@/components/innerblog/InnerBlogBodySection";
import InnerBlogHero from "@/components/innerblog/InnerBlogHero";
import InnerBlogRecommended from "@/components/innerblog/InnerBlogRecommended";
import { getInnerBlogPageData, getInnerBlogSlugs } from "@/data/innerblog";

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

  return (
    <>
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
