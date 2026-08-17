import type { BreadcrumbItem } from "@/types/breadcrumb";
import type { PublicSeoMeta } from "@/lib/seo";
import type { ResourceComingSoon } from "@/lib/resource-coming-soon";

export type WebinarWhyReason = {
  id: string;
  title: string;
  description: string;
  /** Iconify / legacy icon key from backend (e.g. `lucide:award`). */
  icon: string;
};

export type WebinarSpeaker = {
  name: string;
  role: string;
};

export type WebinarWhyJoinItem = {
  id: string;
  label: string;
  /** Iconify / legacy icon key from backend (e.g. `lucide:file-search`). */
  icon: string;
};

export type WebinarOutlineItem = {
  id: string;
  title: string;
  content: string;
};

export type WebinarDetailSectionKey = "agenda" | "whyJoin" | "details" | "outline";

export const DEFAULT_WEBINAR_SECTION_ORDER: WebinarDetailSectionKey[] = [
  "agenda",
  "whyJoin",
  "details",
  "outline",
];

export type WebinarEvent = {
  id: string;
  slug: string;
  title: string;
  topic: string;
  dateLabel: string;
  timeLabel: string;
  durationLabel: string;
  /** ISO datetime (with offset) used by the hero countdown */
  startsAt: string;
  speaker: WebinarSpeaker;
  image: string;
  isFree: boolean;
  href: string;
  /** Short card/meta description */
  description: string;
  /** Hero hook line on the detail page */
  headline: string;
  /** Body section heading (About / Who / What card). Falls back to headline if empty. */
  bodyHeading: string;
  /** Optional TipTap HTML below the body heading (blog-style article body). */
  bodyHtml: string;
  /** Render order for the four main detail columns sections. */
  sectionOrder: WebinarDetailSectionKey[];
  facilitator: {
    name: string;
    credentials: string;
    bio: string;
  };
  whoShouldAttend: {
    intro: string;
    items: string[];
  };
  whatYouGet: string[];
  whyJoin: WebinarWhyJoinItem[];
  agenda: { time: string; title: string }[];
  programOutline: WebinarOutlineItem[];
  breadcrumbs: BreadcrumbItem[];
  seo?: PublicSeoMeta | null;
};

export type RecordedWebinar = {
  id: string;
  slug: string;
  title: string;
  topic: string;
  speaker: WebinarSpeaker;
  rating: string;
  durationLabel: string;
  image: string;
  isFree: boolean;
  youtubeVideoId: string;
};

export type WebinarsListingData = {
  whyEyebrow: string;
  whyHeading: string;
  whySubtext: string;
  whyReasons: WebinarWhyReason[];
  upcomingEyebrow: string;
  upcomingHeading: string;
  upcomingSubtext: string;
  upcomingInitialCount: number;
  upcoming: WebinarEvent[];
  recordedEyebrow: string;
  recordedHeading: string;
  recordedSubtext: string;
  recorded: RecordedWebinar[];
  relatedEyebrow: string;
  relatedHeading: string;
  relatedSubtext: string;
  cta: {
    eyebrow: string;
    heading: string;
    ctaLabel: string;
    ctaHref: string;
    image?: string;
    imageAlt?: string;
  };
  seo?: PublicSeoMeta | null;
  comingSoon: ResourceComingSoon;
};
