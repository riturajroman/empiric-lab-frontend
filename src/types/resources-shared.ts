/** Shared listing building blocks used across resource pages. */

export type ResourceWhyItem = {
  id: string;
  title: string;
  description: string;
  icon:
    | "award"
    | "briefcase"
    | "users"
    | "sparkles"
    | "target"
    | "handshake"
    | "calendar"
    | "mic"
    | "layers"
    | "rocket"
    | "book"
    | "network";
};

export type ResourceListingCta = {
  eyebrow: string;
  heading: string;
  ctaLabel: string;
  ctaHref: string;
};

export type ResourceEventItem = {
  id: string;
  slug: string;
  title: string;
  topic: string;
  dateLabel: string;
  timeLabel: string;
  locationLabel: string;
  durationLabel?: string;
  speakerName?: string;
  speakerRole?: string;
  image: string;
  isFree: boolean;
  href: string;
  mode: "online" | "offline" | "hybrid";
};
