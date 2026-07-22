import type {
  ResourceEventItem,
  ResourceListingCta,
  ResourceWhyItem,
} from "@/types/resources-shared";

export type MeetupHighlight = {
  id: string;
  title: string;
  topic: string;
  city: string;
  dateLabel: string;
  attendeesLabel: string;
  mode: "online" | "offline" | "hybrid";
  image: string;
  summary: string;
  hostName: string;
  hostRole: string;
  takeaways: string[];
  /** Short outcome line shown as a highlight chip, e.g. "4.9 · 92 ratings" */
  ratingLabel?: string;
};

/** Meetup event with detail payload for the modal. */
export type MeetupEvent = ResourceEventItem & {
  summary: string;
  agenda: string[];
  hostName: string;
  hostRole: string;
  seatsLabel: string;
  whatToExpect: string[];
};

export type MeetupsListingData = {
  why: {
    eyebrow: string;
    heading: string;
    subtext: string;
    items: ResourceWhyItem[];
  };
  upcomingHeading: string;
  upcomingSubtext: string;
  upcoming: MeetupEvent[];
  highlightsHeading: string;
  highlightsSubtext: string;
  highlights: MeetupHighlight[];
  webinarsHeading: string;
  webinarsSubtext: string;
  cta: ResourceListingCta;
};
