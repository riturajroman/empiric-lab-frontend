import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogLeadSection from "@/components/blog/BlogLeadSection";
import CategoryCoursesGrid from "@/components/category/CategoryCoursesGrid";
import CategoryHeroSection from "@/components/category/CategoryHeroSection";
import CategoryMentorshipCta from "@/components/category/CategoryMentorshipCta";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import { JsonLd } from "@/components/seo/JsonLd";
import { getBlogLeadData } from "@/data/blog";
import {
  getCategoryCourses,
  getCategoryPageData,
  getCourseCategorySlugs,
} from "@/data/category";
import { seoStructuredData, seoToMetadata } from "@/lib/seo";

/** Fresh CMS on every request — admin edits must appear immediately. */
export const dynamic = "force-dynamic";
export const revalidate = 0;

type PageProps = {
  params: Promise<{ category: string }>;
};

export async function generateStaticParams() {
  const slugs = await getCourseCategorySlugs();
  return slugs.map((category) => ({ category }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category } = await params;
  const data = await getCategoryPageData(category);
  if (!data) return { title: "Courses | Empiric" };

  return seoToMetadata(data.seo, {
    title: `${data.heading} | Empiric Management Solutions`,
    description: data.subtext,
    canonicalPath: `/${data.category.slug}`,
    ogType: "website",
    imageUrl: data.heroImage || null,
    keywords: [data.category.label, `${data.category.label} certification training`, "Empiric Management Solutions"],
  });
}

export default async function CategoryPage({ params }: PageProps) {
  const { category } = await params;

  const [pageData, courses, formDefaults] = await Promise.all([
    getCategoryPageData(category),
    getCategoryCourses(category),
    getBlogLeadData(),
  ]);
  if (!pageData) notFound();

  const lead = {
    ...formDefaults,
    heading: pageData.lead.heading,
    stats: pageData.lead.stats,
  };
  const customJsonLd = seoStructuredData(pageData.seo);

  return (
    <>
      {customJsonLd ? <JsonLd data={customJsonLd} /> : null}
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <CategoryHeroSection data={pageData} />
        <section
          id="courses"
          className="scroll-mt-24 pt-14 pb-12 sm:pt-16 sm:pb-14 lg:pt-28 lg:pb-16"
        >
          <div className="container">
            <CategoryCoursesGrid
              courses={courses}
              categoryLabel={pageData.category.label}
            />
          </div>
        </section>
        <CategoryMentorshipCta data={pageData.mentorshipCta} />
        <div id="drop-query" className="scroll-mt-24 pt-16">
          <BlogLeadSection
            data={lead}
            context={{
              origin: "course-category",
              categoryLabel: pageData.category.label,
              categorySlug: pageData.category.slug,
            }}
          />
        </div>
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
