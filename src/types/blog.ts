import type { BreadcrumbItem } from "@/types/breadcrumb";

/** @deprecated Use BreadcrumbItem from @/types/breadcrumb */
export type BlogBreadcrumb = BreadcrumbItem;

export type BlogAuthor = {
  name: string;
  avatar: string;
};

export type FeaturedBlog = {
  id: string;
  title: string;
  excerpt: string;
  image: string;
  href: string;
  author: BlogAuthor;
  date: string;
  readTime: string;
  views: string;
  ctaLabel: string;
  saveLabel: string;
};

export type BlogTopic = {
  id: string;
  label: string;
};

export type BlogPost = {
  id: string;
  title: string;
  excerpt: string;
  image: string;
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
    courseLabel: string;
    messageLabel: string;
    submitLabel: string;
    courseOptions: { id: string; label: string }[];
  };
};

export type BlogPageData = {
  breadcrumbs: BlogBreadcrumb[];
  trending: {
    title: string;
    subtitle: string;
    featured: FeaturedBlog;
  };
  explorer: {
    title: string;
    topicsHeading: string;
    topics: BlogTopic[];
    activeTopicId: string;
    posts: BlogPost[];
    newsletter: BlogNewsletter;
  };
  courses: {
    title: string;
    subtitle: string;
  };
  lead: BlogLeadSectionData;
};
