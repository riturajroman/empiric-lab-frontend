/** Shared listing building blocks used across resource pages. */

export type ResourceWhyItem = {
  id: string;
  title: string;
  description: string;
  /** Iconify key (`lucide:…`) or legacy short name — rendered via CmsIcon. */
  icon: string;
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
