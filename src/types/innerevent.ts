import type { PublicSeoMeta } from "@/lib/seo";
import type { BreadcrumbItem } from "@/types/breadcrumb";
import type { CourseInquiryFormData } from "@/types/courses";
import type { InnerBlogCourseCtaData } from "@/types/innerblog";

export type InnerEventArticleData = {
  title: string;
  category: string;
  categorySlug?: string;
  eventDate: string;
  location: string;
  featuredImage: string;
  featuredImageAlt: string;
  contentHtml: string;
  shareCount: string;
};

export type InnerEventHeroData = {
  breadcrumbs: BreadcrumbItem[];
  title: string;
  description: string;
  backgroundImage: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
};

export type InnerEventRecommendedItem = {
  id: string;
  title: string;
  excerpt: string;
  image: string;
  href: string;
  category: string;
  eventDate: string;
  location: string;
};

export type InnerEventPageData = {
  slug: string;
  hero: InnerEventHeroData;
  article: InnerEventArticleData;
  courseCta: InnerBlogCourseCtaData | null;
  inquiryForm: CourseInquiryFormData;
  recommended: InnerEventRecommendedItem[];
  seo: PublicSeoMeta | null;
};
