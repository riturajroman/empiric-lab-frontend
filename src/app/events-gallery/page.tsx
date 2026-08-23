import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import BlogCoursesSection from "@/components/blog/BlogCoursesSection";
import BlogLeadSection from "@/components/blog/BlogLeadSection";
import TrendingEventsSection from "@/components/events-gallery/TrendingEventsSection";
import EventsExplorerSection from "@/components/events-gallery/EventsExplorerSection";
import { getEventsGalleryPageData } from "@/data/events-gallery";
import { seoToMetadata } from "@/lib/seo";

type PageProps = {
  searchParams: Promise<{ category?: string; page?: string }>;
};

export async function generateMetadata({
  searchParams,
}: PageProps): Promise<Metadata> {
  const params = await searchParams;
  const data = await getEventsGalleryPageData({
    category: params.category,
    page: Number(params.page) || 1,
  });

  return seoToMetadata(data.meta.seo, {
    title: `${data.meta.title} | Empiric Management Solutions`,
    description: data.meta.description,
    canonicalPath: "/events-gallery",
  });
}

export default async function EventsGalleryPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const data = await getEventsGalleryPageData({
    category: params.category,
    page: Number(params.page) || 1,
  });

  return (
    <>
      <Header />
      <main className="flex-1">
        <TrendingEventsSection
          breadcrumbs={data.breadcrumbs}
          title={data.meta.title}
          subtitle={data.meta.description}
          featured={data.trending?.featured ?? null}
        />
        <EventsExplorerSection
          title={data.explorer.title}
          topicsHeading={data.explorer.topicsHeading}
          categories={data.explorer.categories}
          activeCategorySlug={data.explorer.activeCategorySlug}
          events={data.explorer.events}
          page={data.explorer.page}
          totalPages={data.explorer.totalPages}
        />
        <BlogCoursesSection
          title={data.courses.title}
          subtitle={data.courses.subtitle}
        />
        <BlogLeadSection
          data={data.lead}
          context={{ origin: "events-gallery" }}
        />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
