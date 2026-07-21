import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import CourseBodySection from "@/components/courses/CourseBodySection";
import CourseExploreSection from "@/components/courses/CourseExploreSection";
import CourseHeroSection from "@/components/courses/CourseHeroSection";
import CourseHighlightsSection from "@/components/courses/CourseHighlightsSection";
import CourseNextStepSection from "@/components/courses/CourseNextStepSection";

export const metadata: Metadata = {
  title: "AI-Empowered Leading SAFe® Certification Training | Empiric",
  description:
    "Connect strategy with execution. Lead with agility. Future-proof your career with the SAFe® Agilist credential.",
};

export default function CoursesPage() {
  return (
    <>
      <Header />
      <main className="flex-1">
        <CourseHeroSection />
        <CourseHighlightsSection />
        <CourseBodySection />
        <CourseNextStepSection />
        <CourseExploreSection />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
