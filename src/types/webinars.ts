import type { BreadcrumbItem } from "@/types/breadcrumb";

export type WebinarWhyReason = {
  id: string;
  title: string;
  description: string;
  icon: "expertise" | "career" | "confidence" | "accredited";
};

export type WebinarSpeaker = {
  name: string;
  role: string;
};

export type WebinarWhyJoinItem = {
  id: string;
  label: string;
  icon: "caseStudy" | "experts" | "network" | "resources";
};

export type WebinarOutlineItem = {
  id: string;
  title: string;
  content: string;
};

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
  whyHeading: string;
  whySubtext: string;
  whyReasons: WebinarWhyReason[];
  upcomingHeading: string;
  upcomingSubtext: string;
  upcomingInitialCount: number;
  upcoming: WebinarEvent[];
  recordedHeading: string;
  recordedSubtext: string;
  recorded: RecordedWebinar[];
  cta: {
    eyebrow: string;
    heading: string;
    ctaLabel: string;
    ctaHref: string;
  };
};
