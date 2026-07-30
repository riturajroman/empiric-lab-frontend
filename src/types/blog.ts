import type { BreadcrumbItem } from "@/types/breadcrumb";
import type { PublicSeoMeta } from "@/lib/seo";

/** @deprecated Use BreadcrumbItem from @/types/breadcrumb */
export type BlogBreadcrumb = BreadcrumbItem;

export type BlogAuthor = {
  id?: string;
  name: string;
  avatar: string;
};

export type FeaturedBlog = {
  id: string;
  title: string;
  excerpt: string;
  image: string;
  imageAlt?: string;
  href: string;
  author: BlogAuthor;
  date: string;
  readTime: string;
  views: string;
  ctaLabel: string;
};

/** Topic id is the backend `BlogTopic.slug` — used directly as the `?topic=` filter value. */
export type BlogTopic = {
  id: string;
  label: string;
};

export type BlogPost = {
  id: string;
  title: string;
  excerpt: string;
  image: string;
  imageAlt?: string;
  href: string;
  category: string;
  author: BlogAuthor;
  date: string;
  readTime: string;
  topicId: string;
};

export type BlogNewsletter = {
  title: string;
  description: string;
  placeholder: string;
  buttonLabel: string;
};

export type BlogLeadStat = {
  id: string;
  /** Iconify name or legacy key (`users` / `shield` / `globe`). */
  icon: string;
  value?: string;
  label?: string;
  primaryCta?: string;
  secondaryCta?: string;
  primaryHref?: string;
  secondaryHref?: string;
};

/** Where the shared general enquiry form was submitted from. */
export type GeneralEnquiryContext = {
  origin: "blog" | "course-category";
  categoryLabel?: string;
  categorySlug?: string;
};

export type BlogLeadSectionData = {
  heading: string;
  description: string;
  stats: BlogLeadStat[];
  form: {
    title: string;
    subtitle: string;
    firstNameLabel: string;
    lastNameLabel: string;
    emailLabel: string;
    phoneLabel: string;
    messageLabel: string;
    submitLabel: string;
  };
};

export type BlogPageMeta = {
  title: string;
  description: string;
  seo: PublicSeoMeta | null;
};

export type BlogPageData = {
  meta: BlogPageMeta;
  breadcrumbs: BlogBreadcrumb[];
  trending: { featured: FeaturedBlog } | null;
  explorer: {
    title: string;
    topicsHeading: string;
    topics: BlogTopic[];
    activeTopicId: string;
    /** Non-empty when filtering by author (the dynamic "More articles by X" view). */
    activeAuthorId: string | null;
    activeAuthorName: string | null;
    posts: BlogPost[];
    newsletter: BlogNewsletter;
    page: number;
    totalPages: number;
    total: number;
  };
  courses: {
    title: string;
    subtitle: string;
  };
  lead: BlogLeadSectionData;
};
