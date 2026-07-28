import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogLeadSection from "@/components/blog/BlogLeadSection";
import CategoryCoursesGrid from "@/components/category/CategoryCoursesGrid";
import CategoryHeroSection from "@/components/category/CategoryHeroSection";
import CategoryMentorshipCta from "@/components/category/CategoryMentorshipCta";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import { getBlogLeadData } from "@/data/blog";
import {
  getCategoryCourses,
  getCategoryPageData,
  getCourseCategorySlugs,
} from "@/data/category";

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

  const seo = data.seo;
  const title = seo?.title?.trim() || `${data.heading} | Empiric Management Solutions`;
  const description = seo?.description?.trim() || data.subtext;
  const robots =
    seo?.robotsIndex === false || seo?.robotsFollow === false
      ? {
          index: seo.robotsIndex !== false,
          follow: seo.robotsFollow !== false,
        }
      : undefined;

  return {
    title,
    description,
    alternates: { canonical: seo?.canonicalUrl?.trim() || `/${data.category.slug}` },
    robots,
  };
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

  return (
    <>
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
          <BlogLeadSection data={lead} />
        </div>
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
