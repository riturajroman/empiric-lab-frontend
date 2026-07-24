import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import CourseBodySection from "@/components/courses/CourseBodySection";
import CourseExploreSection from "@/components/courses/CourseExploreSection";
import CourseHeroSection from "@/components/courses/CourseHeroSection";
import CourseHighlightsSection from "@/components/courses/CourseHighlightsSection";
import CourseNextStepSection from "@/components/courses/CourseNextStepSection";
import {
  getAllCourseParams,
  getCourseInCategory,
  isCourseCategorySlug,
} from "@/data/category";

type PageProps = {
  params: Promise<{ category: string; course: string }>;
};

export async function generateStaticParams() {
  return getAllCourseParams();
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category, course: courseSlug } = await params;
  const course = await getCourseInCategory(category, courseSlug);
  if (!course) {
    return {
      title: "Course | Empiric",
      description: "Explore Empiric certification training courses.",
    };
  }

  return {
    title: `${course.title} | Empiric Management Solutions`,
    description: `Enroll in ${course.title} with Empiric Management Solutions.`,
  };
}

export default async function CourseInnerPage({ params }: PageProps) {
  const { category, course: courseSlug } = await params;
  if (!isCourseCategorySlug(category)) notFound();

  const course = await getCourseInCategory(category, courseSlug);
  if (!course) notFound();

  return (
    <>
      <Header />
      <main className="flex-1">
        <CourseHeroSection
          category={category}
          courseLabel={course.title}
          courseSlug={course.slug}
        />
        <CourseHighlightsSection courseSlug={course.slug} />
        <CourseBodySection courseSlug={course.slug} />
        <CourseNextStepSection courseSlug={course.slug} />
        <CourseExploreSection />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
