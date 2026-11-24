import type { MetadataRoute } from "next";
import { getCourseCategorySlugs, getAllCourseParams } from "@/data/category";
import { getBlogSlugs } from "@/data/blog";
import { getInterviewQuestionSlugs } from "@/data/interview-questions";
import { getPracticeExamSlugs } from "@/data/practice-exams";
import { getUpcomingWebinarSlugs } from "@/data/webinars";

/**
 * Dynamic XML sitemap (plan Section 8A) — native Next.js `app/sitemap.ts`
 * convention, auto-served at `/sitemap.xml`. Built from the same static data
 * getters that already drive `generateStaticParams` for these routes today
 * (Section 2's frontend↔backend data-layer migration hasn't happened yet —
 * see the "seo-system" todo notes — so this reflects what's actually live,
 * not the not-yet-connected backend `GET /api/v1/seo/sitemap`), plus the
 * fixed set of static pages that have no DB row to query.
 */

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://empiriclab.in").replace(/\/$/, "");

function url(path: string, overrides: Partial<MetadataRoute.Sitemap[number]> = {}): MetadataRoute.Sitemap[number] {
  return {
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.5,
    ...overrides,
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categorySlugs, courseParams, blogSlugs, interviewSlugs, practiceExamSlugs, webinarSlugs] = await Promise.all([
    getCourseCategorySlugs(),
    getAllCourseParams(),
    getBlogSlugs(),
    getInterviewQuestionSlugs(),
    getPracticeExamSlugs(),
    getUpcomingWebinarSlugs(),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    url("/", { changeFrequency: "daily", priority: 1 }),
    url("/blog", { changeFrequency: "daily", priority: 0.7 }),
    url("/about-us", { changeFrequency: "monthly", priority: 0.4 }),
    url("/about-founder", { changeFrequency: "monthly", priority: 0.3 }),
    url("/contact-us", { changeFrequency: "monthly", priority: 0.5 }),
    url("/consulting", { changeFrequency: "monthly", priority: 0.4 }),
    url("/corporate-training", { changeFrequency: "monthly", priority: 0.4 }),
    url("/why-empiric", { changeFrequency: "monthly", priority: 0.6 }),
    url("/our-experts", { changeFrequency: "monthly", priority: 0.6 }),
    url("/our-communities", { changeFrequency: "monthly", priority: 0.5 }),
    url("/careers", { changeFrequency: "monthly", priority: 0.4 }),
    url("/events-gallery", { changeFrequency: "monthly", priority: 0.4 }),
    url("/webinars", { priority: 0.6 }),
    url("/meetups", { priority: 0.5 }),
    url("/podcasts", { priority: 0.5 }),
    url("/conferences", { priority: 0.5 }),
    url("/faqs", { priority: 0.5 }),
    url("/resources/free-ebooks", { priority: 0.5 }),
    url("/resources/reference-books", { priority: 0.5 }),
    url("/resources/free-tools-and-techniques", { priority: 0.5 }),
    url("/resources/interview-questions", { priority: 0.6 }),
    url("/resources/practice-exams", { priority: 0.6 }),
    url("/resources/placements", { priority: 0.5 }),
    url("/privacy-policy", { changeFrequency: "yearly", priority: 0.1 }),
    url("/cookie-policy", { changeFrequency: "yearly", priority: 0.1 }),
    url("/terms-conditions", { changeFrequency: "yearly", priority: 0.1 }),
    url("/cancellations-and-refund-policy", { changeFrequency: "yearly", priority: 0.1 }),
    url("/customer-grievance", { changeFrequency: "yearly", priority: 0.1 }),
  ];

  const categoryPages = categorySlugs.map((slug) => url(`/${slug}`, { changeFrequency: "weekly", priority: 0.8 }));
  const coursePages = courseParams.map(({ category, course }) => url(`/${category}/${course}`, { changeFrequency: "weekly", priority: 0.9 }));
  const blogPosts = blogSlugs.map((slug) => url(`/blog/${slug}`, { changeFrequency: "monthly", priority: 0.6 }));
  const interviewPages = interviewSlugs.map((slug) => url(`/resources/interview-questions/${slug}`, { priority: 0.5 }));
  const practiceExamPages = practiceExamSlugs.map((slug) => url(`/resources/practice-exams/${slug}`, { priority: 0.5 }));
  const webinarPages = webinarSlugs.map((slug) => url(`/webinars/${slug}`, { priority: 0.5 }));

  return [...staticPages, ...categoryPages, ...coursePages, ...blogPosts, ...interviewPages, ...practiceExamPages, ...webinarPages];
}
