import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import InterviewQuestionsExplorer from "@/components/interview-questions/InterviewQuestionsExplorer";
import PageHeroSection from "@/components/page-hero/PageHeroSection";
import CounsellingCtaBanner from "@/components/shared/CounsellingCtaBanner";
import FeaturedCoursesStrip from "@/components/shared/FeaturedCoursesStrip";
import {
  getInterviewQuestionsHeroData,
  getInterviewQuestionsListingData,
} from "@/data/interview-questions";
import { getCourses } from "@/data/home";
import { seoToMetadata } from "@/lib/seo";
import ResourceComingSoonView from "@/components/resources/ResourceComingSoonView";

export async function generateMetadata(): Promise<Metadata> {
  const listing = await getInterviewQuestionsListingData();
  return seoToMetadata(listing.seo, {
    title: "Interview Questions | Empiric Management Solutions",
    description:
      "Role-ready interview questions and answers to help you prepare with confidence.",
    canonicalPath: "/resources/interview-questions",
  });
}

export default async function InterviewQuestionsPage() {
  const [hero, listing, courses] = await Promise.all([
    getInterviewQuestionsHeroData(),
    getInterviewQuestionsListingData(),
    getCourses(),
  ]);

  if (!hero) return null;
  if (listing.comingSoon.enabled) {
    return <ResourceComingSoonView comingSoon={listing.comingSoon} />;
  }

  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <PageHeroSection data={hero} />
        <InterviewQuestionsExplorer data={listing} />
        <FeaturedCoursesStrip courses={courses} limit={3} />
        <CounsellingCtaBanner data={listing.cta} />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
