/**
 * Blog inner page — backend-only via `GET /blog/:slug` (+ inquiry form from BlogPage).
 * Per-post membership / course / hero CTAs come from the post row.
 */
import { getBackendJson } from "@/lib/backend-content";
import { contentJsonToHtml } from "@/lib/blog-content";
import { toContactEnquiryHref } from "@/lib/contact-href";
import type { PublicSeoMeta } from "@/lib/seo";
import type { CourseInquiryFormData } from "@/types/courses";
import type {
  InnerBlogCourseCtaData,
  InnerBlogMembershipCtaData,
  InnerBlogPageData,
  InnerBlogRecommendedPost,
} from "@/types/innerblog";
import { mapBlogPost } from "@/data/blog";

type BackendAuthor = {
  id: string;
  name: string;
  role?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
};

type BackendTopic = { id: string; slug: string; label: string };

type BackendPost = {
  id: string;
  slug: string;
  title: string;
  excerpt?: string | null;
  author: BackendAuthor;
  topic?: BackendTopic | null;
  featuredImageUrl?: string | null;
  featuredImageAlt?: string | null;
  contentJson?: { html?: string } | null;
  readTime?: string | null;
  publishedAt?: string | null;
  createdAt: string;
  seo?: PublicSeoMeta | null;
  membershipCtaJson?: unknown;
  courseCtaJson?: unknown;
  heroCtaJson?: unknown;
  recommended?: unknown[];
  moreByAuthor?: unknown[];
};

type BackendBlogPage = {
  inquiryFormJson?: unknown;
  explorerJson?: unknown;
};

function formatPublishedLabel(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return `published on ${date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
}

function asObj(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function strField(obj: Record<string, unknown>, key: string, fallback = ""): string {
  const v = obj[key];
  return typeof v === "string" && v.trim() ? v.trim() : fallback;
}

function mapRecommended(raw: unknown[] | undefined): InnerBlogRecommendedPost[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => {
    const mapped = mapBlogPost(item as Parameters<typeof mapBlogPost>[0]);
    return {
      id: mapped.id,
      title: mapped.title,
      excerpt: mapped.excerpt,
      image: mapped.image,
      href: mapped.href,
      category: mapped.category,
      date: mapped.date,
    };
  });
}

function mapMembershipCta(raw: unknown): InnerBlogMembershipCtaData {
  const o = asObj(raw);
  return {
    heading: strField(o, "heading"),
    subtitle: strField(o, "subtitle"),
    ctaLabel: strField(o, "ctaLabel"),
    ctaHref: strField(o, "ctaHref"),
    image: strField(o, "image"),
    imageAlt: strField(o, "imageAlt"),
  };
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
    title: strField(o, "title") || "Request More Information",
    subtitle: strField(o, "subtitle") || "Share your details and our learning advisor will get back to you shortly.",
    firstNameLabel: strField(o, "firstNameLabel") || "First Name",
    firstNamePlaceholder: "Enter your first name",
    lastNameLabel: strField(o, "lastNameLabel") || "Last Name",
    lastNamePlaceholder: "Enter your last name",
    emailLabel: strField(o, "emailLabel") || "Work Email",
    emailPlaceholder: "Enter your email id",
    phoneLabel: strField(o, "phoneLabel") || "Phone Number",
    phonePlaceholder: "Enter your phone number",
    countryCode: strField(o, "countryCode") || "+91",
    messageLabel: strField(o, "messageLabel") || "Message",
    messagePlaceholder: strField(o, "messagePlaceholder") || "Tell us about your learning goals",
    termsPrefix: strField(o, "termsPrefix") || "By Signing up, you agree to our ",
    termsLabel: strField(o, "termsLabel") || "Terms & Conditions",
    termsHref: strField(o, "termsHref") || "/terms-conditions",
    privacyConnector: strField(o, "privacyConnector") || " and our ",
    privacyLabel: strField(o, "privacyLabel") || "Privacy and Policy",
    privacyHref: strField(o, "privacyHref") || "/privacy-policy",
    submitLabel: (() => {
      const label = strField(o, "submitLabel");
      if (!label || label.toLowerCase().includes("advisor")) return "Request Information";
      return label;
    })(),
  };
}

export async function getInnerBlogPageData(slug: string): Promise<InnerBlogPageData | null> {
  const [post, pageMeta] = await Promise.all([
    getBackendJson<BackendPost>(`/blog/${slug}`),
    getBackendJson<BackendBlogPage>("/blog/page"),
  ]);
  if (!post) return null;

  const recommendedPosts = mapRecommended(post.recommended);
  const author = post.author;
  const hero = asObj(post.heroCtaJson);
  const membershipCta = mapMembershipCta(post.membershipCtaJson);
  const courseCta = mapCourseCta(post.courseCtaJson);
  const explorer = asObj(pageMeta?.explorerJson);

  return {
    slug: post.slug,
    seo: post.seo ?? null,
    hero: {
      breadcrumbs: [
        { id: "home", label: "Home", href: "/", isHome: true },
        { id: "blog", label: "Blog", href: "/blog" },
        ...(post.topic ? [{ id: "topic", label: post.topic.label, href: `/blog?topic=${post.topic.slug}` }] : []),
        { id: "current", label: post.title },
      ],
      title: post.title,
      description: post.excerpt || "",
      backgroundImage: post.featuredImageUrl || "",
      primaryCta: {
        label: strField(hero, "primaryLabel", "Explore Courses"),
        href: strField(hero, "primaryHref", "/safe"),
      },
      secondaryCta: {
        label:
          strField(hero, "secondaryLabel") ||
          (strField(hero, "brochureLabel") && strField(hero, "brochureLabel") !== "Download Brochure"
            ? strField(hero, "brochureLabel")
            : "Contact Us"),
        href: toContactEnquiryHref(strField(hero, "secondaryHref") || "/contact-us#enquiry"),
      },
    },
    article: {
      title: post.title,
      authorName: author.name,
      authorHref: "#author",
      publishedLabel: formatPublishedLabel(post.publishedAt || post.createdAt),
      readTime: post.readTime || "",
      shareCount: "",
      featuredImage: post.featuredImageUrl || "",
      featuredImageAlt: (post.featuredImageAlt && post.featuredImageAlt.trim()) || post.title,
      contentHtml: contentJsonToHtml(post.contentJson),
    },
    author: {
      id: author.id,
      name: author.name,
      role: author.role || "",
      avatar: author.avatarUrl || "",
      bio: author.bio || "",
      moreArticlesLabel: `More articles by ${author.name.split(" ")[0]}`,
      moreArticlesHref: `/blog?author=${author.id}`,
    },
    membershipCta,
    courseCta,
    inquiryForm: mapInquiryForm(pageMeta?.inquiryFormJson),
    recommended: {
      title: strField(explorer, "recommendedTitle"),
      browseLabel: strField(explorer, "recommendedBrowseLabel"),
      browseHref: "/blog",
      posts: recommendedPosts,
    },
  };
}
