import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import InterviewQuestionsExplorer from "@/components/interview-questions/InterviewQuestionsExplorer";
import PageHeroSection from "@/components/page-hero/PageHeroSection";
import CounsellingCtaBanner from "@/components/shared/CounsellingCtaBanner";
import FeaturedCoursesStrip from "@/components/shared/FeaturedCoursesStrip";
import { getInterviewQuestionsListingData } from "@/data/interview-questions";
import { getCourses } from "@/data/home";
import { getResourcePageData } from "@/data/resource";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getResourcePageData("interview-questions");
  return {
    title: `${data?.resource.label ?? "Interview Questions"} | Empiric Management Solutions`,
    description: data?.subtext,
  };
}

export default async function InterviewQuestionsPage() {
  const [hero, listing, courses] = await Promise.all([
    getResourcePageData("interview-questions"),
    getInterviewQuestionsListingData(),
    getCourses(),
  ]);

  if (!hero) return null;

  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <PageHeroSection data={hero} />
        <InterviewQuestionsExplorer data={listing} />
        <FeaturedCoursesStrip
          courses={courses}
          limit={3}
          heading="Explore Related Courses"
          subtext="Pair interview prep with certification training that employers recognize."
        />
        <CounsellingCtaBanner />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
