import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import BlogCoursesSection from "@/components/blog/BlogCoursesSection";
import BlogExplorerSection from "@/components/blog/BlogExplorerSection";
import BlogLeadSection from "@/components/blog/BlogLeadSection";
import TrendingBlogsSection from "@/components/blog/TrendingBlogsSection";
import { getBlogPageData } from "@/data/blog";

export const metadata: Metadata = {
  title: "Blog | Empiric Management Solutions",
  description:
    "Insightful articles on Agile, Project Management, Cloud, ITIL, and career growth from Empiric experts.",
};

export default async function BlogPage() {
  const data = await getBlogPageData();

  return (
    <>
      <Header />
      <main className="flex-1">
        <TrendingBlogsSection
          breadcrumbs={data.breadcrumbs}
          title={data.trending.title}
          subtitle={data.trending.subtitle}
          featured={data.trending.featured}
        />
        <BlogExplorerSection
          title={data.explorer.title}
          topicsHeading={data.explorer.topicsHeading}
          topics={data.explorer.topics}
          activeTopicId={data.explorer.activeTopicId}
          posts={data.explorer.posts}
          newsletter={data.explorer.newsletter}
        />
        <BlogCoursesSection
          title={data.courses.title}
          subtitle={data.courses.subtitle}
        />
        <BlogLeadSection data={data.lead} />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
