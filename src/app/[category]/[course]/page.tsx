import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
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
import { getCourseCmsBundle } from "@/data/courseCms";
import { getCourseIdentity, resolveCourseSlug } from "@/data/courseIdentity";
import { JsonLd } from "@/components/seo/JsonLd";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://empiriclab.in").replace(/\/$/, "");

type PageProps = {
  params: Promise<{ category: string; course: string }>;
};

export async function generateStaticParams() {
  return getAllCourseParams();
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category, course: courseSlug } = await params;
  const identity = getCourseIdentity(courseSlug);
  const course = await getCourseInCategory(category, courseSlug);
  if (!course || !identity) {
    return {
      title: "Course | Empiric Management Solutions",
      description: "Explore Empiric certification training courses.",
    };
  }

  const bundle = await getCourseCmsBundle(course.slug);
  const content = bundle?.page ?? null;
  const seoDescription = bundle?.seoDescription ?? identity.seoDescription;
  const certificateImage = bundle?.certificateImage ?? identity.certificateImage;
  const certificateImageAlt = bundle?.certificateImageAlt ?? identity.certificateImageAlt;

  return {
    title: `${identity.title} | Empiric Management Solutions`,
    description: seoDescription,
    alternates: {
      canonical: `/${identity.category}/${identity.slug}`,
    },
    openGraph: {
      title: identity.title,
      description: seoDescription,
      url: `/${identity.category}/${identity.slug}`,
      type: "website",
      images: [{ url: certificateImage, alt: certificateImageAlt }],
    },
    keywords: [
      identity.title,
      content?.credential,
      `${identity.category} certification training`,
      "Empiric Management Solutions",
    ].filter(Boolean) as string[],
  };
}

export default async function CourseInnerPage({ params }: PageProps) {
  const { category, course: courseSlug } = await params;
  if (!isCourseCategorySlug(category)) notFound();

  const identity = getCourseIdentity(courseSlug);
  if (!identity || identity.category !== category) notFound();

  const canonicalSlug = resolveCourseSlug(courseSlug);
  if (courseSlug !== canonicalSlug) {
    redirect(`/${category}/${canonicalSlug}`);
  }

  const course = await getCourseInCategory(category, canonicalSlug);
  if (!course) notFound();

  const bundle = await getCourseCmsBundle(course.slug);
  const content = bundle?.page ?? null;
  const offer = bundle?.offer;
  const seoDescription = bundle?.seoDescription ?? identity.seoDescription;
  const pageUrl = `${SITE_URL}/${category}/${course.slug}`;

  // Course + FAQPage schema (plan Section 8A) — built from the exact same
  // `content`/`offer` data already powering the visible sections below.
  const courseJsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: identity.title,
    description: seoDescription,
    url: pageUrl,
    provider: { "@type": "Organization", name: "Empiric Management Solutions", sameAs: SITE_URL },
    ...(offer?.price ? { offers: { "@type": "Offer", price: offer.price, priceCurrency: "INR", url: pageUrl } } : {}),
  };
  const faqJsonLd =
    content && content.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: content.faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: { "@type": "Answer", text: faq.answer },
          })),
        }
      : null;

  return (
    <>
      <JsonLd data={courseJsonLd} />
      {faqJsonLd ? <JsonLd data={faqJsonLd} /> : null}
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
