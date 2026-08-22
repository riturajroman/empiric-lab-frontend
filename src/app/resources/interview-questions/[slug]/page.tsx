import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import InterviewDescriptionSection from "@/components/interview-questions/InterviewDescriptionSection";
import InterviewDetailContent from "@/components/interview-questions/InterviewDetailContent";
import InterviewDetailHero from "@/components/interview-questions/InterviewDetailHero";
import CounsellingCtaBanner from "@/components/shared/CounsellingCtaBanner";
import FeaturedCoursesStrip from "@/components/shared/FeaturedCoursesStrip";
import { getCourses } from "@/data/home";
import {
  getInterviewQuestionBySlug,
  getInterviewQuestionSlugs,
  getInterviewQuestionsListingData,
} from "@/data/interview-questions";

import { seoToMetadata, seoStructuredData } from "@/lib/seo";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const slugs = await getInterviewQuestionSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getInterviewQuestionBySlug(slug);
  if (!data) return { title: "Interview Questions | Empiric" };

  return seoToMetadata(data.seo, {
    title: `${data.title} | Empiric Management Solutions`,
    description: data.description,
    canonicalPath: `/resources/interview-questions/${slug}`,
    imageUrl: data.heroImage,
  });
}

export default async function InterviewQuestionDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const listing = await getInterviewQuestionsListingData();
  if (listing.comingSoon.enabled) redirect("/resources/interview-questions");
  const [data, courses] = await Promise.all([
    getInterviewQuestionBySlug(slug),
    getCourses(),
  ]);
  if (!data) notFound();

  const customJsonLd = seoStructuredData(data.seo);

  return (
    <>
      {customJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(customJsonLd) }}
        />
      ) : null}
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <InterviewDetailHero data={data} />
        <InterviewDetailContent data={data} />
        <InterviewDescriptionSection data={data.longDescription} />
        <FeaturedCoursesStrip courses={courses} limit={3} />
        <CounsellingCtaBanner data={data.cta ?? undefined} />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
