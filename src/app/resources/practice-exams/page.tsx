import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import PageHeroSection from "@/components/page-hero/PageHeroSection";
import PracticeExamBenefitsSection from "@/components/practice-exams/PracticeExamBenefitsSection";
import PracticeExamsExplorer from "@/components/practice-exams/PracticeExamsExplorer";
import CounsellingCtaBanner from "@/components/shared/CounsellingCtaBanner";
import FeaturedCoursesStrip from "@/components/shared/FeaturedCoursesStrip";
import { getCourses } from "@/data/home";
import {
  getPracticeExamsHeroData,
  getPracticeExamsListingData,
} from "@/data/practice-exams";
import { seoToMetadata } from "@/lib/seo";
import ResourceComingSoonView from "@/components/resources/ResourceComingSoonView";

export async function generateMetadata(): Promise<Metadata> {
  const listing = await getPracticeExamsListingData();
  return seoToMetadata(listing.seo, {
    title: "Practice Exams | Empiric Management Solutions",
    description: "Test your readiness with practice exams that mirror real exam patterns and difficulty.",
    canonicalPath: "/resources/practice-exams",
  });
}

export default async function PracticeExamsPage() {
  const [hero, listing, courses] = await Promise.all([
    getPracticeExamsHeroData(),
    getPracticeExamsListingData(),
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
        <PracticeExamBenefitsSection
          eyebrow={listing.benefitsEyebrow}
          heading={listing.benefitsHeading}
          benefits={listing.benefits}
        />
        <PracticeExamsExplorer data={listing} />
        <FeaturedCoursesStrip courses={courses} limit={3} />
        <CounsellingCtaBanner data={listing.cta} />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
