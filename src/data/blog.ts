/**
 * Blog listing page — backend-only (BlogPage sections + posts/topics/authors).
 * No marketing copy is hardcoded here; missing fields render empty.
 */
import { getBackendJson, getBackendJsonList } from "@/lib/backend-content";
import type { PublicSeoMeta } from "@/lib/seo";
import type {
  BlogAuthor,
  BlogLeadSectionData,
  BlogNewsletter,
  BlogPageData,
  BlogPost,
  BlogTopic,
  FeaturedBlog,
} from "@/types/blog";

export const BLOG_PAGE_SIZE = 10;

type BackendAuthor = {
  id: string;
  name: string;
  avatarUrl?: string | null;
};

type BackendTopic = {
  id: string;
  slug: string;
  label: string;
};

type BackendPost = {
  id: string;
  slug: string;
  title: string;
  excerpt?: string | null;
  author: BackendAuthor;
  topic?: BackendTopic | null;
  featuredImageUrl?: string | null;
  featuredImageAlt?: string | null;
  readTime?: string | null;
  publishedAt?: string | null;
  createdAt: string;
  viewCount?: number | null;
};

type BackendBlogPage = {
  title?: string | null;
  description?: string | null;
  seo?: PublicSeoMeta | null;
  newsletterJson?: unknown;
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
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function str(obj: Record<string, unknown>, key: string, fallback = ""): string {
  const v = obj[key];
  return typeof v === "string" ? v : fallback;
}

function mapAuthor(author: BackendAuthor): BlogAuthor {
  return { id: author.id, name: author.name, avatar: author.avatarUrl || "" };
}

export function mapBlogPost(post: BackendPost): BlogPost {
  return {
    id: post.id,
    title: post.title,
    excerpt: post.excerpt || "",
    image: post.featuredImageUrl || "",
    imageAlt: (post.featuredImageAlt && post.featuredImageAlt.trim()) || post.title,
    href: `/blog/${post.slug}`,
    category: post.topic?.label || "",
    author: mapAuthor(post.author),
    date: formatDate(post.publishedAt || post.createdAt),
    readTime: post.readTime || "",
    topicId: post.topic?.slug || "",
  };
}

function formatViews(count: number | null | undefined): string {
  const n = Number(count) || 0;
  if (n <= 0) return "";
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "")}k Views`;
  return `${n} Views`;
}

function mapFeatured(post: BackendPost, readCtaLabel: string): FeaturedBlog {
  return {
    id: post.id,
    title: post.title,
    excerpt: post.excerpt || "",
    image: post.featuredImageUrl || "",
    imageAlt: (post.featuredImageAlt && post.featuredImageAlt.trim()) || post.title,
    href: `/blog/${post.slug}`,
    author: mapAuthor(post.author),
    date: formatDate(post.publishedAt || post.createdAt),
    readTime: post.readTime || "",
    views: formatViews(post.viewCount),
    ctaLabel: readCtaLabel,
  };
}

function mapNewsletter(raw: unknown): BlogNewsletter {
  const o = asObj(raw);
  return {
    title: str(o, "title"),
    description: str(o, "description"),
    placeholder: str(o, "placeholder"),
    buttonLabel: str(o, "buttonLabel"),
  };
}

function mapLead(raw: unknown): BlogLeadSectionData {
  const o = asObj(raw);
  const form = asObj(o.form);
  const statsRaw = Array.isArray(o.stats) ? o.stats : [];
  const courseOptionsRaw = Array.isArray(form.courseOptions) ? form.courseOptions : [];
  return {
    heading: str(o, "heading"),
    description: str(o, "description"),
    stats: statsRaw.map((item, i) => {
      const s = asObj(item);
      return {
        id: str(s, "id", `stat-${i}`),
        icon: str(s, "icon"),
        value: str(s, "value"),
        label: str(s, "label"),
      };
    }),
    form: {
      title: str(form, "title"),
      subtitle: str(form, "subtitle"),
      firstNameLabel: str(form, "firstNameLabel"),
      lastNameLabel: str(form, "lastNameLabel"),
      emailLabel: str(form, "emailLabel"),
      phoneLabel: str(form, "phoneLabel"),
      courseLabel: str(form, "courseLabel"),
      messageLabel: str(form, "messageLabel"),
      submitLabel: str(form, "submitLabel"),
      courseOptions: courseOptionsRaw.map((opt, i) => {
        const c = asObj(opt);
        return { id: str(c, "id", `course-${i}`), label: str(c, "label") };
      }),
    },
  };
}

/** Shared lead section — stored on BlogPage.leadJson (also reused by category / corporate pages). */
export async function getBlogLeadData(): Promise<BlogLeadSectionData> {
  const pageMeta = await getBackendJson<BackendBlogPage>("/blog/page");
  return mapLead(pageMeta?.leadJson);
}

export async function getBlogTopics(): Promise<BlogTopic[]> {
  const topics = (await getBackendJson<BackendTopic[]>("/blog/topics")) || [];
  return topics.map((t) => ({ id: t.slug, label: t.label }));
}

/** All published post slugs — used by `sitemap.ts`. */
export async function getBlogSlugs(): Promise<string[]> {
  const list = await getBackendJsonList<{ slug: string }>("/blog?page=1&pageSize=200");
  return (list?.items || []).map((p) => p.slug);
}

type BlogPageParams = {
  topic?: string;
  author?: string;
  page?: number;
};

export async function getBlogPageData(params: BlogPageParams = {}): Promise<BlogPageData> {
  const page = Math.max(1, Number(params.page) || 1);
  const topic = params.topic?.trim() || "";
  const authorId = params.author?.trim() || "";

  const listQuery = new URLSearchParams();
  listQuery.set("page", String(page));
  listQuery.set("pageSize", String(BLOG_PAGE_SIZE));
  if (topic) listQuery.set("topic", topic);
  if (authorId) listQuery.set("author", authorId);

  const [pageMeta, topics, list, trendingPost, authors] = await Promise.all([
    getBackendJson<BackendBlogPage>("/blog/page"),
    getBlogTopics(),
    getBackendJsonList<BackendPost>(`/blog?${listQuery.toString()}`),
    getBackendJson<BackendPost>("/blog/trending"),
    authorId ? getBackendJson<BackendAuthor[]>("/blog/authors") : Promise.resolve(null),
  ]);

  const explorer = asObj(pageMeta?.explorerJson);
  const courses = asObj(pageMeta?.coursesSectionJson);
  const allArticlesLabel = str(explorer, "allArticlesLabel", "All Articles");
  const discoverTitle = str(explorer, "discoverTitle");
  const byAuthorPrefix = str(explorer, "byAuthorTitlePrefix", "Articles by");
  const readCtaLabel = str(explorer, "readCtaLabel", "Read this blog");

  const posts = (list?.items || []).map(mapBlogPost);
  const total = list?.meta.total ?? posts.length;
  const totalPages = Math.max(1, Math.ceil(total / BLOG_PAGE_SIZE));
  const activeAuthor = authorId ? authors?.find((a) => a.id === authorId) || null : null;

  const breadcrumbs = [
    { id: "home", label: "Home", href: "/", isHome: true },
    { id: "blog", label: "Blog", href: "/blog" },
    ...(activeAuthor ? [{ id: "author", label: `By ${activeAuthor.name}` }] : []),
  ];

  return {
    meta: {
      title: pageMeta?.title || "",
      description: pageMeta?.description || "",
      seo: pageMeta?.seo ?? null,
    },
    breadcrumbs,
    trending: trendingPost ? { featured: mapFeatured(trendingPost, readCtaLabel) } : null,
    explorer: {
      title: activeAuthor ? `${byAuthorPrefix} ${activeAuthor.name}`.trim() : discoverTitle,
      topicsHeading: str(explorer, "topicsHeading"),
      topics: [{ id: "", label: allArticlesLabel }, ...topics],
      activeTopicId: topic,
      activeAuthorId: authorId || null,
      activeAuthorName: activeAuthor?.name ?? null,
      posts,
      newsletter: mapNewsletter(pageMeta?.newsletterJson),
      page,
      totalPages,
      total,
    },
    courses: {
      title: str(courses, "title"),
      subtitle: str(courses, "subtitle"),
    },
    lead: mapLead(pageMeta?.leadJson),
  };
}
