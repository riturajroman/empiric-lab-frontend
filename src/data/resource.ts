/**
 * Resources catalog + listing hero data.
 *
 * Async getters so each can later swap to a real API without changing pages.
 * Hero layout is shared via PageHeroSection — only copy/images change per slug.
 */
import type { ResourceMeta, ResourcePageData } from "@/types/resource";
import type { PageHeroStat } from "@/types/page-hero";
import { toContactEnquiryHref } from "@/lib/contact-href";

export const RESOURCE_SLUGS = [
  "free-ebooks",
  "reference-books",
  "free-tools-and-techniques",
  "interview-questions",
  "webinars",
  "practice-exams",
  "placements",
  "meetups",
] as const;

export type ResourceSlug = (typeof RESOURCE_SLUGS)[number];

export type GenericResourceSlug = Exclude<
  ResourceSlug,
  | "free-ebooks"
  | "interview-questions"
  | "practice-exams"
  | "webinars"
  | "reference-books"
  | "free-tools-and-techniques"
  | "placements"
  | "meetups"
>;

/** Resources handled by `/resources/[resource]` (dedicated folders excluded). */
export const GENERIC_RESOURCE_SLUGS: readonly GenericResourceSlug[] = [];

export function isResourceSlug(value: string): value is ResourceSlug {
  return (RESOURCE_SLUGS as readonly string[]).includes(value);
}

export function isGenericResourceSlug(value: string): value is GenericResourceSlug {
  return (GENERIC_RESOURCE_SLUGS as readonly string[]).includes(value);
}

const RESOURCE_META: Record<ResourceSlug, ResourceMeta> = {
  "free-ebooks": {
    id: "free-ebooks",
    slug: "free-ebooks",
    label: "Free E-Books",
    description:
      "Curated free e-books and study materials to deepen your certification readiness.",
  },
  "reference-books": {
    id: "reference-books",
    slug: "reference-books",
    label: "Reference Books",
    description:
      "Curated reference books and study materials to deepen your certification readiness.",
  },
  "free-tools-and-techniques": {
    id: "free-tools-and-techniques",
    slug: "free-tools-and-techniques",
    label: "Free Tools and Techniques",
    description:
      "Handy tools, frameworks, and practical templates to elevate Agile execution.",
  },
  "interview-questions": {
    id: "interview-questions",
    slug: "interview-questions",
    label: "Interview Questions",
    description:
      "Role-ready interview questions and answers to help you prepare with confidence.",
  },
  webinars: {
    id: "webinars",
    slug: "webinars",
    label: "Webinars",
    description:
      "Live and on-demand webinars led by industry practitioners and certified trainers.",
  },
  "practice-exams": {
    id: "practice-exams",
    slug: "practice-exams",
    label: "Practice Exams",
    description:
      "Exam-style practice tests designed to build speed, accuracy, and exam confidence.",
  },
  placements: {
    id: "placements",
    slug: "placements",
    label: "Placements",
    description:
      "Career support and placement pathways connected to our training programs.",
  },
  meetups: {
    id: "meetups",
    slug: "meetups",
    label: "Meetups",
    description:
      "Community meetups to network, learn, and exchange practical delivery insights.",
  },
};

const DEFAULT_STATS: PageHeroStat[] = [
  {
    id: "enrolled",
    value: "500,000+",
    label: "Professional Enrolled",
    icon: "user",
    tone: "green",
  },
  {
    id: "trainers",
    value: "150+",
    label: "Global Trainers",
    icon: "users",
    tone: "amber",
  },
  {
    id: "workshops",
    value: "300+",
    label: "Workshops Every Month",
    icon: "building",
    tone: "pink",
  },
  {
    id: "countries",
    value: "130+",
    label: "Countries",
    icon: "globe",
    tone: "blue",
  },
];

const DEFAULT_AVATARS = [
  "/user1.jpg",
  "/user2.jpg",
  "/user3.jpg",
  "/user4.jpg",
  "/user5.jpg",
];

/** Per-resource hero overrides (content + image). Unlisted fields use shared defaults. */
const RESOURCE_HERO_OVERRIDES: Partial<
  Record<
    ResourceSlug,
    Partial<
      Pick<
        ResourcePageData,
        | "heading"
        | "subtext"
        | "heroImage"
        | "heroImageAlt"
        | "features"
        | "primaryCta"
        | "secondaryCta"
        | "enrolled"
        | "stats"
      >
    >
  >
> = {
  "free-ebooks": {
    heading: "Free E-Books to Accelerate Your Learning Journey",
    subtext:
      "Explore expert-curated free e-books that support certification prep and long-term skill growth.",
  },
  "reference-books": {
    heading: "Reference Books to Accelerate Your Learning Journey",
    subtext:
      "Explore expert-curated reference books that support certification prep and long-term skill growth.",
  },
  "free-tools-and-techniques": {
    heading: "Free Tools & Techniques to Accelerate Your Agile Journey",
    subtext:
      "Explore expert-curated free templates, tools, and techniques that support delivery excellence and continuous improvement.",
  },
  "interview-questions": {
    heading: "Interview Questions to Crack Your Next Opportunity",
    subtext:
      "Practice with curated interview questions mapped to real roles and hiring expectations.",
  },
  webinars: {
    heading: "Webinars with Practitioners Who Deliver Results",
    subtext:
      "Join live webinars covering frameworks, tools, and career-ready insights.",
  },
  "practice-exams": {
    heading: "Practice Exams Built for Real Certification Success",
    subtext:
      "Test your readiness with practice exams that mirror real exam patterns and difficulty.",
  },
  placements: {
    heading: "Placements Support That Moves Your Career Forward",
    subtext:
      "Get guidance, visibility, and pathways that connect your training to career outcomes.",
    stats: [
      {
        id: "placed",
        value: "12,000+",
        label: "Learners Guided",
        icon: "user",
        tone: "green",
      },
      {
        id: "partners",
        value: "180+",
        label: "Hiring Partners",
        icon: "building",
        tone: "amber",
      },
      {
        id: "roles",
        value: "40+",
        label: "Role Pathways",
        icon: "users",
        tone: "pink",
      },
      {
        id: "countries",
        value: "25+",
        label: "Countries Reached",
        icon: "globe",
        tone: "blue",
      },
    ],
  },
  meetups: {
    heading: "Meetups to Learn, Connect, and Grow Together",
    subtext:
      "Attend community meetups designed for networking and practical knowledge exchange.",
  },
};

export async function getResourceSlugs(): Promise<ResourceSlug[]> {
  return [...RESOURCE_SLUGS];
}

export async function getGenericResourceSlugs(): Promise<GenericResourceSlug[]> {
  return [...GENERIC_RESOURCE_SLUGS];
}

export async function getResourceMeta(
  slug: string,
): Promise<ResourceMeta | null> {
  if (!isResourceSlug(slug)) return null;
  return RESOURCE_META[slug];
}

export async function getResourcePageData(
  slug: string,
): Promise<ResourcePageData | null> {
  const resource = await getResourceMeta(slug);
  if (!resource) return null;

  const overrides = RESOURCE_HERO_OVERRIDES[resource.slug as ResourceSlug] ?? {};

  return {
    resource,
    breadcrumbs: [
      { id: "home", label: "Home", href: "/", isHome: true },
      { id: "resources", label: "Resources", href: "/resources" },
      { id: "current", label: resource.label },
    ],
    heading:
      overrides.heading ??
      `${resource.label} — Learn, Practice, and Grow with Empiric`,
    subtext: overrides.subtext ?? resource.description,
    enrolled: overrides.enrolled ?? {
      avatars: DEFAULT_AVATARS,
      label: "144,000+ Learners",
    },
    features: overrides.features ?? [
      {
        id: "curated",
        label: `Access carefully curated ${resource.label.toLowerCase()} from industry experts.`,
      },
      {
        id: "practical",
        label: "Learn with practical, career-focused content you can apply immediately.",
      },
      {
        id: "trusted",
        label: "Trusted by professionals across 130+ countries worldwide.",
      },
    ],
    primaryCta: {
      label: overrides.primaryCta?.label ?? "Contact Learning Advisor",
      href: toContactEnquiryHref(overrides.primaryCta?.href ?? "/contact-us"),
    },
    secondaryCta: overrides.secondaryCta ?? {
      label: "Explore Resources",
      href: "#resources",
    },
    heroImage:
      overrides.heroImage ?? "/images/course-detail/hero-course-inner.webp",
    heroImageAlt:
      overrides.heroImageAlt ?? `${resource.label} resources at Empiric`,
    stats: overrides.stats ?? DEFAULT_STATS,
  };
}
