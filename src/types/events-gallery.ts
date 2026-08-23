import type { PublicSeoMeta } from "@/lib/seo";
import type { BreadcrumbItem } from "@/types/breadcrumb";
import type { BlogLeadSectionData } from "@/types/blog";

export type EventCategory = {
  id: string;
  slug: string;
  label: string;
  count?: number;
};

export type EventListItem = {
  id: string;
  title: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  href: string;
  category: string;
  categorySlug: string;
  eventDate: string;
  location: string;
  views?: string;
};

export type FeaturedEvent = {
  id: string;
  title: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  href: string;
  category: string;
  eventDate: string;
  location: string;
  views?: string;
  ctaLabel: string;
};

export type EventsGalleryPageData = {
  meta: {
    title: string;
    description: string;
    seo: PublicSeoMeta | null;
  };
  breadcrumbs: BreadcrumbItem[];
  trending: {
    featured: FeaturedEvent | null;
  };
  explorer: {
    title: string;
    topicsHeading: string;
    categories: EventCategory[];
    activeCategorySlug: string;
    events: EventListItem[];
    page: number;
    totalPages: number;
  };
  courses: {
    title: string;
    subtitle: string;
  };
  lead: BlogLeadSectionData;
};
