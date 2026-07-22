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
import { getPracticeExamsListingData } from "@/data/practice-exams";
import { getResourcePageData } from "@/data/resource";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getResourcePageData("practice-exams");
  return {
    title: `${data?.resource.label ?? "Practice Exams"} | Empiric Management Solutions`,
    description: data?.subtext,
  };
}

export default async function PracticeExamsPage() {
  const [hero, listing, courses] = await Promise.all([
    getResourcePageData("practice-exams"),
    getPracticeExamsListingData(),
    getCourses(),
  ]);

  if (!hero) return null;

  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <PageHeroSection data={hero} />
        <PracticeExamBenefitsSection benefits={listing.benefits} />
        <PracticeExamsExplorer data={listing} />
        <FeaturedCoursesStrip
          courses={courses}
          limit={3}
          heading="Explore Related Courses"
          subtext="Turn practice into certification success with guided training programs."
        />
        <CounsellingCtaBanner />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
