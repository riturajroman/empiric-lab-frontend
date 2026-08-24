import { getBackendJson, getBackendJsonList } from "@/lib/backend-content";
import type { PublicSeoMeta } from "@/lib/seo";
import type { BlogLeadSectionData } from "@/types/blog";
import type {
  EventCategory,
  EventListItem,
  EventsGalleryPageData,
  FeaturedEvent,
} from "@/types/events-gallery";

export const EVENTS_PAGE_SIZE = 10;

type BackendCategory = {
  id: string;
  slug: string;
  label: string;
  postCount?: number;
};

type BackendEvent = {
  id: string;
  slug: string;
  title: string;
  excerpt?: string | null;
  category?: BackendCategory | null;
  featuredImageUrl?: string | null;
  featuredImageAlt?: string | null;
  eventDate?: string | null;
  location?: string | null;
  publishedAt?: string | null;
  createdAt: string;
  viewCount?: number | null;
};

type BackendEventsPage = {
  title?: string | null;
  description?: string | null;
  seo?: PublicSeoMeta | null;
  coursesSectionJson?: unknown;
  leadJson?: unknown;
  explorerJson?: unknown;
};

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" });
}

function asObj(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function str(obj: Record<string, unknown>, key: string, fallback = ""): string {
  const v = obj[key];
  return typeof v === "string" ? v : fallback;
}

function formatViews(count: number | null | undefined): string {
  const n = Number(count) || 0;
  if (n <= 0) return "";
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "")}k Views`;
  return `${n} Views`;
}

export function mapEventListItem(event: BackendEvent): EventListItem {
  return {
    id: event.id,
    title: event.title,
    excerpt: event.excerpt || "",
    image: event.featuredImageUrl || "/photo-1.jpg",
    imageAlt: (event.featuredImageAlt && event.featuredImageAlt.trim()) || event.title,
    href: `/events-gallery/${event.slug}`,
    category: event.category?.label || "General Event",
    categorySlug: event.category?.slug || "",
    eventDate: formatDate(event.eventDate || event.publishedAt || event.createdAt),
    location: event.location || "Empiric Learning Hub",
    views: formatViews(event.viewCount),
  };
}

function mapFeaturedEvent(event: BackendEvent): FeaturedEvent {
  return {
    id: event.id,
    title: event.title,
    excerpt: event.excerpt || "",
    image: event.featuredImageUrl || "/photo-1.jpg",
    imageAlt: (event.featuredImageAlt && event.featuredImageAlt.trim()) || event.title,
    href: `/events-gallery/${event.slug}`,
    category: event.category?.label || "Featured Event",
    eventDate: formatDate(event.eventDate || event.publishedAt || event.createdAt),
    location: event.location || "Empiric Learning Hub",
    views: formatViews(event.viewCount),
    ctaLabel: "View Event Details",
  };
}

function mapLead(raw: unknown): BlogLeadSectionData {
  const o = asObj(raw);
  const form = asObj(o.form);
  const statsRaw = Array.isArray(o.stats) ? o.stats : [];

  return {
    heading: str(o, "title", str(o, "heading", "Interested in Hosting or Attending an Event?")),
    description: str(
      o,
      "subtitle",
      str(
        o,
        "description",
        "Connect with our events team for custom corporate workshops, speaking engagements, and community meetups.",
      ),
    ),
    stats: statsRaw
      .map((item, i) => {
        const s = asObj(item);
        return {
          id: str(s, "id", `stat-${i}`),
          icon: str(s, "icon"),
          value: str(s, "value"),
          label: str(s, "label"),
        };
      })
      .filter((s) => s.value || s.label),
    form: {
      title: str(form, "title", "Drop Your Inquiry"),
      subtitle: str(form, "subtitle", "We respond within 1 business day with all details."),
      firstNameLabel: str(form, "firstNameLabel", "First Name"),
      lastNameLabel: str(form, "lastNameLabel", "Last Name"),
      emailLabel: str(form, "emailLabel", "Email Address"),
      phoneLabel: str(form, "phoneLabel", "Phone Number"),
      messageLabel: str(form, "messageLabel", "Your Message"),
      submitLabel: str(form, "submitLabel", str(o, "ctaLabel", "Send Message")),
    },
  };
}

export async function getEventsGalleryPageData(params: {
  category?: string;
  page?: number;
}): Promise<EventsGalleryPageData> {
  const pageNumber = Math.max(1, params.page || 1);
  const activeCategorySlug = (params.category || "").trim();

  const qs = new URLSearchParams();
  qs.set("page", String(pageNumber));
  qs.set("pageSize", String(EVENTS_PAGE_SIZE));
  if (activeCategorySlug) qs.set("category", activeCategorySlug);

  const [pageRes, categoriesRes, trendingRes, listRes] = await Promise.all([
    getBackendJson<BackendEventsPage>("/events-gallery/page"),
    getBackendJson<BackendCategory[]>("/events-gallery/categories"),
    getBackendJson<BackendEvent>("/events-gallery/trending"),
    getBackendJsonList<BackendEvent>(`/events-gallery?${qs.toString()}`),
  ]);

  const page = pageRes || {};
  const explorerObj = asObj(page.explorerJson);
  const coursesObj = asObj(page.coursesSectionJson);

  const events = (listRes?.items || []).map(mapEventListItem);
  const totalItems = listRes?.meta?.total ?? events.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / EVENTS_PAGE_SIZE));

  const rawCategories = Array.isArray(categoriesRes) ? categoriesRes : [];
  const totalEventsCount = rawCategories.reduce((sum, c) => sum + (c.postCount || 0), 0);
  const categories: EventCategory[] = [
    {
      id: "",
      slug: "",
      label: "All Events",
      count: totalEventsCount > 0 ? totalEventsCount : totalItems,
    },
    ...rawCategories.map((c) => ({
      id: c.id,
      slug: c.slug,
      label: c.label,
      count: c.postCount ?? 0,
    })),
  ];

  const trendingFeatured = trendingRes ? mapFeaturedEvent(trendingRes) : null;

  return {
    meta: {
      title: page.title || "Events & Agile Community Gatherings",
      description:
        page.description ||
        "Discover our upcoming and past Agile meetups, masterclasses, executive roundtables, and interactive transformation workshops.",
      seo: page.seo ?? null,
    },
    breadcrumbs: [
      { id: "home", label: "Home", href: "/", isHome: true },
      { id: "events-gallery", label: "Events Gallery" },
    ],
    trending: {
      featured: trendingFeatured,
    },
    explorer: {
      title: str(explorerObj, "title", "All Events & Gatherings"),
      topicsHeading: str(explorerObj, "topicsHeading", "Event Categories"),
      categories,
      activeCategorySlug,
      events,
      page: pageNumber,
      totalPages,
    },
    courses: {
      title: str(coursesObj, "title", "Discover Our Certification Courses"),
      subtitle: str(
        coursesObj,
        "subtitle",
        "Explore global Agile, Scrum, SAFe, and Leadership certifications delivered by world-class practitioners.",
      ),
    },
    lead: mapLead(page.leadJson),
  };
}
