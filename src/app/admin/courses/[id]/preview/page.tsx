import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/home/Header";
import Footer from "@/components/home/Footer";
import ContactBar from "@/components/home/ContactBar";
import CourseHeroContent from "@/components/courses/CourseHeroContent";
import CoursePricingCard from "@/components/courses/CoursePricingCard";
import CourseHighlightList from "@/components/courses/CourseHighlightList";
import CourseGlanceCard from "@/components/courses/CourseGlanceCard";
import CourseBodyClient from "@/components/courses/CourseBodyClient";
import CourseNextStepCta from "@/components/courses/CourseNextStepCta";
import CourseExploreSection from "@/components/courses/CourseExploreSection";
import { buildCourseDataFromBundle } from "@/data/courses";
import { parseCourseCmsPayload } from "@/data/courseCmsPayload";
import type { CourseCmsBundle } from "@/data/courseCms";
import { AdminPreviewToolbar } from "@/components/admin/AdminPreviewToolbar";
import { getBackendJson } from "@/lib/backend-content";
import type { AdminCourse } from "@/lib/admin-api";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const course = await getBackendJson<AdminCourse>(`/courses/preview/${id}`);
  return {
    title: `[Preview] ${course?.title || "Course"} | Empiric Admin`,
    robots: { index: false, follow: false },
  };
}

export default async function AdminCoursePreviewPage({ params }: Props) {
  const { id: courseId } = await params;
  const course = await getBackendJson<AdminCourse>(`/courses/preview/${courseId}`);

  if (!course) {
    notFound();
  }

  const categorySlug = course.category?.slug || "safe";
  const categoryName = course.category?.name;
  const courseSlug = course.slug || "course";

  const parsedCms = parseCourseCmsPayload(course.contentJson, courseSlug);

  const priceFromRow =
    course.price != null && course.price !== "" && Number(course.price) > 0
      ? Number(course.price)
      : parsedCms.offer.price;
  const originalFromRow =
    course.originalPrice != null &&
    course.originalPrice !== "" &&
    Number(course.originalPrice) > 0
      ? Number(course.originalPrice)
      : parsedCms.offer.originalPrice;

  const bundle: CourseCmsBundle = {
    ...parsedCms,
    page: {
      ...parsedCms.page,
      slug: courseSlug,
      title: course.title || parsedCms.page.title,
    },
    offer: {
      ...parsedCms.offer,
      price: priceFromRow,
      originalPrice: originalFromRow,
    },
    categorySlug,
    courseId: course.id,
    trainingDuration:
      typeof course.trainingDuration === "string"
        ? course.trainingDuration
        : null,
  };

  const { heroData, highlightsData, bodyData, nextStepData } =
    buildCourseDataFromBundle(bundle, categorySlug, categoryName, courseSlug);

  return (
    <div className="relative min-h-screen bg-white">
      {/* Floating Sticky Admin Preview Header */}
      <AdminPreviewToolbar
        courseId={course.id}
        courseTitle={course.title}
        courseSlug={courseSlug}
        categorySlug={categorySlug}
        categoryName={categoryName}
        status={course.status}
      />

      {/* Public Page UI (Server Components + Client Components) */}
      <Header />
      <main className="flex-1">
        {/* Course Hero */}
        <section className="bg-[#FAFBFC]">
          <div className="container py-8 sm:py-10 lg:py-12">
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,63fr)_minmax(0,37fr)] lg:gap-8">
              <CourseHeroContent data={heroData} />
              <CoursePricingCard data={heroData.pricingCard} />
            </div>
          </div>
        </section>

        {/* Highlights Section */}
        <section className="relative overflow-hidden bg-gray-100">
          <div className="container relative py-12 sm:py-14 lg:py-16">
            <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-[minmax(0,50fr)_minmax(0,50fr)]">
              <div className="relative min-w-0">
                <span className="inline-flex w-fit items-center rounded-full border border-primary-700 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-primary-700 sm:text-xs">
                  {highlightsData.badge}
                </span>

                <h2 className="mt-4 font-heading text-[28px] leading-none font-bold tracking-tight capitalize text-base-700 sm:mt-5 sm:text-4xl">
                  {highlightsData.heading}
                </h2>

                <div className="mt-7 sm:mt-8 lg:mt-9">
                  <CourseHighlightList items={highlightsData.items} />
                </div>
              </div>

              <div className="relative min-w-0 lg:sticky lg:top-28">
                <CourseGlanceCard
                  data={highlightsData.glance}
                  courseTitle={highlightsData.courseTitle}
                  courseId={highlightsData.courseId}
                  pdfs={highlightsData.curriculumPdfs}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Course Body (Curriculum, Batches, About, Objectives, Exam Guide, Practice Test, FAQs, Certificate) */}
        <CourseBodyClient data={bodyData} />

        {/* Next Step CTA */}
        <CourseNextStepCta data={nextStepData} />

        {/* Explore Other Courses */}
        <CourseExploreSection excludeCategory={categorySlug} />
      </main>
      <Footer />
      <ContactBar />
    </div>
  );
}
