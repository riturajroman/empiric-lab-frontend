import type { CoursesMegaMenuData } from "@/types/category";

export type NavLink = {
  id: string;
  label: string;
  href: string;
};

export type NavDropdownSubItem = {
  id: string;
  label: string;
  href: string;
};

export type NavDropdownItem = {
  id: string;
  label: string;
  href: string;
  items?: NavDropdownSubItem[];
};

export type NavDropdown = {
  id: string;
  label: string;
  items: NavDropdownItem[];
};

export type NavItem =
  | ({ type: "link" } & NavLink)
  | ({ type: "dropdown" } & NavDropdown);

export type MobileNavProps = {
  navItems: NavItem[];
  coursesMegaMenu: CoursesMegaMenuData;
};

export type HeroBadgeStat = {
  id: string;
  icon: string;
  value: string;
  label: string;
};

export type HeroData = {
  eyebrow: string;
  heading: string;
  subtext: string;
  ctaLabel: string;
  ctaHref: string;
  trustedAvatars: string[];
  trustedLabel: string;
  stats: HeroBadgeStat[];
};

export type ClientLogo = {
  id: string;
  name: string;
  src: string;
};

export type WhoWeAreFeature = {
  id: string;
  label: string;
};

export type WhoWeArePerk = {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
};

export type WhoWeAreData = {
  eyebrow: string;
  heading: string;
  paragraphs: string[];
  featuresHeading: string;
  features: WhoWeAreFeature[];
  ctaLabel: string;
  ctaHref: string;
  perks: WhoWeArePerk[];
  images: {
    primary: string;
    secondary: string;
  };
};

export type StatItem = {
  id: string;
  icon: string;
  value: string;
  label: string;
  variant: "outline" | "solid";
};

export type CourseCategory = {
  id: string;
  label: string;
};

export type Course = {
  id: string;
  /** URL slug used in /{category}/{slug} */
  slug: string;
  title: string;
  image: string;
  date: string;
  bonusLabel: string;
  trainingDuration: string;
  rating: number;
  price?: number | null;
  originalPrice?: number | null;
  category: string;
  earlyBirdActive?: boolean;
  earlyBirdMaxUsers?: number | null;
  /** Listing card icons + editable labels (from Identity / contentJson.listingCard). */
  listingCard?: {
    assuredIcon: string;
    assuredLabel: string;
    dateIcon: string;
    bonusIcon: string;
    durationIcon: string;
    starIcon: string;
  };
};

/** Shared person record — same source for PersonCard + PersonDetailModal */
export type TeamMember = {
  id: string;
  name: string;
  photo: string;
  currentRole: string;
  qualification: string;
  experience: string;
  linkedInUrl: string;
  about: string;
  expertise: string[];
  /** Optional label above card bullets */
  workedWithLabel: string;
  /** Up to 4 short bullets on the person card */
  highlights: string[];
};

export type Expert = TeamMember;

export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  role: string;
  avatar: string;
  linkedinHref: string;
};

export type TestimonialsData = {
  heading: string;
  description: string;
  joinedAvatars: string[];
  joinedLabel: string;
  testimonials: Testimonial[];
};

export type TrainingPartner = {
  id: string;
  name: string;
  logo: string;
};

export type FooterLink = {
  id: string;
  label: string;
  href: string;
};

export type FooterLinkGroup = {
  id: string;
  heading: string;
  links: FooterLink[];
};

export type FooterSocialLink = {
  id: string;
  label: string;
  href: string;
  icon: string;
};

export type FooterData = {
  description: string;
  phone: string;
  email: string;
  linkGroups: FooterLinkGroup[];
  socialLinks: FooterSocialLink[];
  learningPaths: {
    id: string;
    heading: string;
    links: FooterLink[];
  }[];
  activeProgramsLabel: string;
  copyright: string;
  copyrightContacts: {
    email: string;
    phone: string;
    queryLabel: string;
    queryHref: string;
  };
};
