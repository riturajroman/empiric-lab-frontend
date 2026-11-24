import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import PageHeroSection from "@/components/page-hero/PageHeroSection";
import {
  getResourcePageData,
  getGenericResourceSlugs,
  isGenericResourceSlug,
} from "@/data/resource";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ resource: string }>;
};

export async function generateStaticParams() {
  const slugs = await getGenericResourceSlugs();
  return slugs.map((resource) => ({ resource }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { resource } = await params;
  const data = await getResourcePageData(resource);
  if (!data) return { title: "Resources | Empiric" };

  return {
    title: `${data.resource.label} | Empiric Management Solutions`,
    description: data.subtext,
  };
}

export default async function ResourcePage({ params }: PageProps) {
  const { resource } = await params;
  if (!isGenericResourceSlug(resource)) notFound();

  const pageData = await getResourcePageData(resource);
  if (!pageData) notFound();

  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <PageHeroSection data={pageData} />
        <section
          id="resources"
          className="scroll-mt-24 pt-14 pb-16 sm:pt-16 sm:pb-20 lg:pt-28 lg:pb-24"
        >
          <div className="container">
            <h2 className="font-heading text-2xl font-bold tracking-tight text-[#0B1B33] sm:text-3xl">
              Explore {pageData.resource.label}
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-7 text-[#475569] sm:text-lg">
              {pageData.resource.description}
            </p>
          </div>
        </section>
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
