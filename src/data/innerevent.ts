import { getBackendJson } from "@/lib/backend-content";
import { contentJsonToHtml } from "@/lib/blog-content";
import type { PublicSeoMeta } from "@/lib/seo";
import type { CourseInquiryFormData } from "@/types/courses";
import type { InnerBlogCourseCtaData } from "@/types/innerblog";
import type {
  InnerEventArticleData,
  InnerEventPageData,
  InnerEventRecommendedItem,
} from "@/types/innerevent";
import { mapEventListItem } from "@/data/events-gallery";

type BackendCategory = { id: string; slug: string; label: string };

type BackendEvent = {
  id: string;
  slug: string;
  title: string;
  excerpt?: string | null;
  category?: BackendCategory | null;
  featuredImageUrl?: string | null;
  featuredImageAlt?: string | null;
  contentJson?: { html?: string } | null;
  eventDate?: string | null;
  location?: string | null;
  publishedAt?: string | null;
  createdAt: string;
  seo?: PublicSeoMeta | null;
  courseCtaJson?: unknown;
  heroCtaJson?: unknown;
  recommended?: unknown[];
};

type BackendEventsPage = {
  inquiryFormJson?: unknown;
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

function strField(obj: Record<string, unknown>, key: string, fallback = ""): string {
  const v = obj[key];
  return typeof v === "string" && v.trim() ? v.trim() : fallback;
}

function mapRecommended(raw: unknown[] | undefined): InnerEventRecommendedItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => {
    const mapped = mapEventListItem(item as Parameters<typeof mapEventListItem>[0]);
    return {
      id: mapped.id,
      title: mapped.title,
      excerpt: mapped.excerpt,
      image: mapped.image,
      href: mapped.href,
      category: mapped.category,
      eventDate: mapped.eventDate,
      location: mapped.location,
    };
  });
}

function mapCourseCta(raw: unknown): InnerBlogCourseCtaData | null {
  const o = asObj(raw);
  const title = strField(o, "title");
  const image = strField(o, "image");
  if (!title && !image) return null;
  return {
    eyebrow: strField(o, "eyebrow"),
    title,
    description: strField(o, "description"),
    ctaLabel: strField(o, "ctaLabel"),
    ctaHref: strField(o, "ctaHref"),
    image,
    imageAlt: strField(o, "imageAlt", title),
  };
}

function mapInquiryForm(raw: unknown): CourseInquiryFormData {
  const o = asObj(raw);
  return {
    title: strField(o, "heading", "Inquire About This Event"),
    subtitle: strField(
      o,
      "subheading",
      "Need more details, group passes, or want to invite our speakers to your organization?",
    ),
    firstNameLabel: strField(o, "firstNameLabel", "First Name"),
    firstNamePlaceholder: strField(o, "firstNamePlaceholder", "Enter your first name"),
    lastNameLabel: strField(o, "lastNameLabel", "Last Name"),
    lastNamePlaceholder: strField(o, "lastNamePlaceholder", "Enter your last name"),
    emailLabel: strField(o, "emailLabel", "Email Address"),
    emailPlaceholder: strField(o, "emailPlaceholder", "Enter your email id"),
    phoneLabel: strField(o, "phoneLabel", "Phone Number"),
    phonePlaceholder: strField(o, "phonePlaceholder", "Enter your phone number"),
    countryCode: strField(o, "countryCode", "IN"),
    messageLabel: strField(o, "messageLabel", "Your Message / Inquiry"),
    messagePlaceholder: strField(
      o,
      "messagePlaceholder",
      "Tell us about your event attendance or corporate requirement...",
    ),
    termsPrefix: strField(o, "termsPrefix", "By submitting, you agree to our"),
    termsLabel: strField(o, "termsLabel", "Terms and Conditions"),
    termsHref: strField(o, "termsHref", "/terms-conditions"),
    privacyConnector: strField(o, "privacyConnector", "and"),
    privacyLabel: strField(o, "privacyLabel", "Privacy Policy"),
    privacyHref: strField(o, "privacyHref", "/privacy-policy"),
    submitLabel: strField(o, "submitLabel", "Send Inquiry"),
  };
}

export async function getInnerEventPageData(
  slug: string,
  previewToken?: string,
): Promise<InnerEventPageData | null> {
  const [eventRes, pageRes] = await Promise.all([
    getBackendJson<BackendEvent>(
      `/events-gallery/${slug}${previewToken ? `?previewToken=${encodeURIComponent(previewToken)}` : ""}`,
    ),
    getBackendJson<BackendEventsPage>("/events-gallery/page"),
  ]);

  const raw = eventRes;
  if (!raw) return null;

  const heroCtaObj = asObj(raw.heroCtaJson);
  const heroTitle = raw.title;
  const heroDescription = raw.excerpt || "";

  const article: InnerEventArticleData = {
    title: raw.title,
    category: raw.category?.label || "Community Event",
    categorySlug: raw.category?.slug,
    eventDate: formatDate(raw.eventDate || raw.publishedAt || raw.createdAt),
    location: raw.location || "Empiric Learning Hub",
    featuredImage: raw.featuredImageUrl || "/photo-1.jpg",
    featuredImageAlt: (raw.featuredImageAlt && raw.featuredImageAlt.trim()) || raw.title,
    contentHtml: contentJsonToHtml(raw.contentJson),
    shareCount: "0",
  };

  return {
    slug: raw.slug,
    hero: {
      breadcrumbs: [
        { id: "home", label: "Home", href: "/", isHome: true },
        { id: "events-gallery", label: "Events Gallery", href: "/events-gallery" },
        ...(raw.category
          ? [{ id: "cat", label: raw.category.label, href: `/events-gallery?category=${raw.category.slug}` }]
          : []),
        { id: "current", label: raw.title },
      ],
      title: heroTitle,
      description: heroDescription,
      backgroundImage: "/hero-bg.png",
      primaryCta: {
        label: strField(heroCtaObj, "primaryLabel", "Inquire About Event"),
        href: strField(heroCtaObj, "primaryHref", "#event-inquiry-form"),
      },
      secondaryCta: {
        label: strField(heroCtaObj, "secondaryLabel", "Explore All Events"),
        href: strField(heroCtaObj, "secondaryHref", "/events-gallery"),
      },
    },
    article,
    courseCta: mapCourseCta(raw.courseCtaJson),
    inquiryForm: mapInquiryForm(pageRes?.inquiryFormJson),
    recommended: mapRecommended(raw.recommended),
    seo: raw.seo ?? null,
  };
}
