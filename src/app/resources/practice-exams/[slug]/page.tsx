import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import PracticeExamAuthGate from "@/components/practice-exams/PracticeExamAuthGate";
import PracticeExamDetailBody from "@/components/practice-exams/PracticeExamDetailBody";
import PracticeExamDetailHero from "@/components/practice-exams/PracticeExamDetailHero";
import CounsellingCtaBanner from "@/components/shared/CounsellingCtaBanner";
import FeaturedCoursesStrip from "@/components/shared/FeaturedCoursesStrip";
import { getCourses } from "@/data/home";
import {
  getPracticeExamBySlug,
  getPracticeExamSlugs,
  getPracticeExamsListingData,
} from "@/data/practice-exams";
import { seoToMetadata } from "@/lib/seo";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const slugs = await getPracticeExamSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPracticeExamBySlug(slug);
  if (!data) return { title: "Practice Exams | Empiric" };

  return seoToMetadata(data.seo, {
    title: `${data.title} | Empiric Management Solutions`,
    description: data.description,
    canonicalPath: `/resources/practice-exams/${slug}`,
  });
}

export default async function PracticeExamDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const listing = await getPracticeExamsListingData();
  if (listing.comingSoon.enabled) redirect("/resources/practice-exams");
  const [data, courses] = await Promise.all([
    getPracticeExamBySlug(slug),
    getCourses(),
  ]);
  if (!data) notFound();

  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <PracticeExamAuthGate>
          <PracticeExamDetailHero data={data} />
          <PracticeExamDetailBody data={data} />
          <FeaturedCoursesStrip courses={courses} limit={3} />
          <CounsellingCtaBanner data={data.cta ?? undefined} />
        </PracticeExamAuthGate>
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
