import type { BreadcrumbItem } from "@/types/breadcrumb";
import type { CourseInquiryFormData } from "@/types/courses";
import type { PublicSeoMeta } from "@/lib/seo";

export type InnerBlogAuthor = {
  id: string;
  name: string;
  role: string;
  avatar: string;
  bio: string;
  moreArticlesLabel: string;
  moreArticlesHref: string;
};

export type InnerBlogHeroData = {
  breadcrumbs: BreadcrumbItem[];
  title: string;
  description: string;
  backgroundImage: string;
  primaryCta: { label: string; href: string };
  /** Resource title passed to the shared "Download Brochure" lead modal. */
  brochureCtaLabel: string;
  brochureResourceTitle: string;
};

/** Post body now renders the admin rich-text HTML directly instead of a
 * hand-authored block union — content is fully CMS-driven. */
export type InnerBlogArticleData = {
  title: string;
  authorName: string;
  authorHref?: string;
  publishedLabel: string;
  readTime: string;
  shareCount: string;
  featuredImage: string;
  featuredImageAlt: string;
  contentHtml: string;
};

export type InnerBlogMembershipCtaData = {
  heading: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  imageAlt: string;
};

/** Shared sidebar “Recommended next step” course card (BlogPage.courseCtaJson). */
export type InnerBlogCourseCtaData = {
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  imageAlt: string;
};

export type InnerBlogRecommendedPost = {
  id: string;
  title: string;
  excerpt: string;
  image: string;
  href: string;
  category: string;
  date: string;
};

export type InnerBlogPageData = {
  slug: string;
  seo: PublicSeoMeta | null;
  hero: InnerBlogHeroData;
  article: InnerBlogArticleData;
  author: InnerBlogAuthor;
  membershipCta: InnerBlogMembershipCtaData;
  courseCta: InnerBlogCourseCtaData | null;
  inquiryForm: CourseInquiryFormData;
  recommended: {
    title: string;
    browseLabel: string;
    browseHref: string;
    posts: InnerBlogRecommendedPost[];
  };
};
