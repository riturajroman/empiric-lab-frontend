import type { BreadcrumbItem } from "@/types/breadcrumb";
import type { CourseInquiryFormData } from "@/types/courses";

export type InnerBlogAuthor = {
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
  secondaryCta: { label: string; href: string };
};

export type InnerBlogContentBlock =
  | { type: "paragraph"; id: string; text: string }
  | { type: "heading"; id: string; text: string }
  | { type: "checklist"; id: string; items: string[] }
  | { type: "bullets"; id: string; items: string[] }
  | { type: "cta"; id: string; label: string; href: string };

export type InnerBlogArticleData = {
  title: string;
  authorName: string;
  authorHref?: string;
  publishedLabel: string;
  readTime: string;
  shareCount: string;
  featuredImage: string;
  featuredImageAlt: string;
  blocks: InnerBlogContentBlock[];
};

export type InnerBlogMembershipCtaData = {
  heading: string;
  subtitle: string;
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
  hero: InnerBlogHeroData;
  article: InnerBlogArticleData;
  author: InnerBlogAuthor;
  membershipCta: InnerBlogMembershipCtaData;
  inquiryForm: CourseInquiryFormData;
  recommended: {
    title: string;
    browseLabel: string;
    browseHref: string;
    posts: InnerBlogRecommendedPost[];
  };
};
