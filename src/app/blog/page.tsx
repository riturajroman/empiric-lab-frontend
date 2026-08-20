import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import BlogCoursesSection from "@/components/blog/BlogCoursesSection";
import BlogExplorerSection from "@/components/blog/BlogExplorerSection";
import BlogLeadSection from "@/components/blog/BlogLeadSection";
import TrendingBlogsSection from "@/components/blog/TrendingBlogsSection";
import { getBlogPageData } from "@/data/blog";
import { seoToMetadata } from "@/lib/seo";

type PageProps = {
  searchParams: Promise<{ topic?: string; author?: string; page?: string }>;
};

export async function generateMetadata({
  searchParams,
}: PageProps): Promise<Metadata> {
  const params = await searchParams;
  const data = await getBlogPageData({
    topic: params.topic,
    author: params.author,
    page: Number(params.page) || 1,
  });

  return seoToMetadata(data.meta.seo, {
    title: `${data.meta.title} | Empiric Management Solutions`,
    description: data.meta.description,
    canonicalPath: "/blog",
  });
}

export default async function BlogPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const data = await getBlogPageData({
    topic: params.topic,
    author: params.author,
    page: Number(params.page) || 1,
  });

  return (
    <>
      <Header />
      <main className="flex-1">
        <TrendingBlogsSection
          breadcrumbs={data.breadcrumbs}
          title={data.meta.title}
          subtitle={data.meta.description}
          featured={data.trending?.featured ?? null}
        />
        <BlogExplorerSection
          title={data.explorer.title}
          topicsHeading={data.explorer.topicsHeading}
          topics={data.explorer.topics}
          activeTopicId={data.explorer.activeTopicId}
          activeAuthorId={data.explorer.activeAuthorId}
          activeAuthorName={data.explorer.activeAuthorName}
          posts={data.explorer.posts}
          page={data.explorer.page}
          totalPages={data.explorer.totalPages}
        />
        <BlogCoursesSection
          title={data.courses.title}
          subtitle={data.courses.subtitle}
        />
        <BlogLeadSection data={data.lead} context={{ origin: "blog" }} />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
