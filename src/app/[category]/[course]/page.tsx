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
import { getAllCourseParams } from "@/data/category";
import { getCourseCmsBundle } from "@/data/courseCms";
import { resolveCourseSlug } from "@/data/courseIdentity";
import { JsonLd } from "@/components/seo/JsonLd";
import { seoStructuredData, seoToMetadata } from "@/lib/seo";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://empiriclab.in").replace(/\/$/, "");

/** Fresh CMS on every request — admin edits must appear immediately. */
export const dynamic = "force-dynamic";
export const revalidate = 0;

type PageProps = {
  params: Promise<{ category: string; course: string }>;
};

export async function generateStaticParams() {
  return getAllCourseParams();
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category, course: courseSlug } = await params;
  const bundle = await getCourseCmsBundle(category, courseSlug);
  if (!bundle) {
    return {
      title: "Course | Empiric Management Solutions",
      description: "Explore Empiric certification training courses.",
    };
  }

  const canonicalSlug = bundle.page?.slug || resolveCourseSlug(courseSlug);
  const content = bundle.page;
  const title = content.title || canonicalSlug;
  const targetCategory = bundle.categorySlug || category;
  const seoDescription =
    bundle.seo?.description?.trim() ||
    bundle.seoDescription ||
    content.description ||
    "Explore Empiric certification training courses.";

  return seoToMetadata(bundle.seo, {
    title: `${title} | Empiric Management Solutions`,
    description: seoDescription,
    canonicalPath: `/${targetCategory}/${canonicalSlug}`,
    ogType: "website",
    imageUrl: bundle.seo?.ogImageUrl || bundle.certificateImage,
    keywords: [
      title,
      content.credential,
      `${targetCategory} certification training`,
      "Empiric Management Solutions",
    ].filter(Boolean) as string[],
  });
}

export default async function CourseInnerPage({ params }: PageProps) {
  const { category, course: courseSlug } = await params;

  const bundle = await getCourseCmsBundle(category, courseSlug);

  // If backend found a permanent 308 redirect target (from SlugRedirect)
  if (bundle?.redirectTo) {
    redirect(bundle.redirectTo);
  }

  if (!bundle?.page?.title) notFound();

  const targetCategory = bundle.categorySlug || category;
  const canonicalSlug = bundle.page.slug || resolveCourseSlug(courseSlug);

  if (courseSlug !== canonicalSlug || category !== targetCategory) {
    redirect(`/${targetCategory}/${canonicalSlug}`);
  }

  const content = bundle.page;
  const offer = bundle.offer;
  const seoDescription =
    bundle.seo?.description?.trim() || bundle.seoDescription || content.description;
  const pageUrl = `${SITE_URL}/${targetCategory}/${canonicalSlug}`;
  const title = content.title;
  const customJsonLd = seoStructuredData(bundle.seo);

  const courseJsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: title,
    description: seoDescription,
    url: pageUrl,
    provider: { "@type": "Organization", name: "Empiric Management Solutions", sameAs: SITE_URL },
    ...(offer?.price ? { offers: { "@type": "Offer", price: offer.price, priceCurrency: "INR", url: pageUrl } } : {}),
  };
  const faqJsonLd =
    content.faqs.length > 0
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
      {customJsonLd ? <JsonLd data={customJsonLd} /> : null}
      <JsonLd data={courseJsonLd} />
      {faqJsonLd ? <JsonLd data={faqJsonLd} /> : null}
      <Header />
      <main className="flex-1">
        <CourseHeroSection
          category={category}
          courseLabel={title}
          courseSlug={canonicalSlug}
        />
        <CourseHighlightsSection category={category} courseSlug={canonicalSlug} />
        <CourseBodySection category={category} courseSlug={canonicalSlug} />
        <CourseNextStepSection category={category} courseSlug={canonicalSlug} />
        <CourseExploreSection excludeCategory={category} />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
