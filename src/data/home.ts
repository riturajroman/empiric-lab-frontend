/**
 * Homepage content — CMS sections are backend-only via `GET /home`.
 * Header/footer nav + popular courses stay local until those modules are wired.
 */
import type {
  ClientLogo,
  Course,
  CourseCategory,
  Expert,
  FooterData,
  HeroBadgeStat,
  HeroData,
  NavDropdown,
  NavItem,
  NavLink,
  StatItem,
  TestimonialsData,
  TeamMember,
  TrainingPartner,
  WhoWeAreData,
} from "@/types/home";
import { getBackendJson, str, strArray } from "@/lib/backend-content";
import { getApiBaseUrl } from "@/lib/api-url";

type BackendHero = {
  eyebrow: string | null;
  heading: string | null;
  subtext: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
  trustedAvatarsJson: unknown;
  trustedLabel: string | null;
  statsJson: unknown;
} | null;

type BackendWhoWeAre = {
  eyebrow: string | null;
  heading: string | null;
  paragraphsJson: unknown;
  featuresHeading: string | null;
  featuresJson: unknown;
  ctaLabel: string | null;
  ctaHref: string | null;
  primaryImageUrl: string | null;
  secondaryImageUrl: string | null;
} | null;

type BackendStat = {
  label: string;
  icon: string | null;
  value: string;
  variant: string | null;
};

type BackendPerson = {
  name: string;
  currentRole: string | null;
  qualification: string | null;
  experience: string | null;
  linkedInUrl: string | null;
  about: string | null;
  expertiseJson: unknown;
  workedWithLabel: string | null;
  highlightsJson: unknown;
  photoUrl: string | null;
};

type BackendTestimonial = {
  name: string;
  quote: string;
  role: string | null;
  linkedinHref: string | null;
  avatarUrl: string | null;
};

type BackendTrainingPartner = { name: string; logoUrl: string | null };
type BackendClientLogo = { name: string; url: string | null };

type BackendSeo = {
  title: string | null;
  description: string | null;
  keywordsJson?: unknown;
  canonicalUrl: string | null;
  robotsIndex: boolean | null;
  robotsFollow: boolean | null;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImageUrl?: string | null;
  ogType: string | null;
  twitterCard: string | null;
  twitterTitle: string | null;
  twitterDescription: string | null;
  twitterImageUrl?: string | null;
  structuredDataType?: string | null;
  structuredDataJson?: Record<string, unknown> | null;
} | null;

export type PublicHome = {
  hero: (NonNullable<BackendHero> & { seo?: BackendSeo }) | null;
  whoWeAre: BackendWhoWeAre;
  stats: BackendStat[];
  team: BackendPerson[];
  experts: BackendPerson[];
  testimonials: BackendTestimonial[];
  trainingPartners: BackendTrainingPartner[];
  clientLogos: BackendClientLogo[];
};

/** Cached `GET /home` — `null` means the CMS is unreachable / unhealthy. */
export function getPublicHome() {
  return getBackendJson<PublicHome>("/home");
}

function personHighlights(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((v): v is string => typeof v === "string")
    .map((v) => v.trim())
    .filter(Boolean)
    .slice(0, 4);
}

function mapPerson(
  backend: BackendPerson,
  index: number,
  kind: "team" | "expert",
): TeamMember {
  return {
    id: `${kind}-${index}`,
    name: backend.name,
    photo: backend.photoUrl ?? "",
    currentRole: backend.currentRole ?? "",
    qualification: backend.qualification ?? "",
    experience: backend.experience ?? "",
    linkedInUrl: kind === "expert" ? "" : (backend.linkedInUrl ?? ""),
    about: backend.about ?? "",
    expertise: strArray(backend.expertiseJson, []),
    workedWithLabel: backend.workedWithLabel ?? "",
    highlights: personHighlights(backend.highlightsJson),
  };
}

function heroStats(value: unknown): HeroBadgeStat[] {
  if (!Array.isArray(value) || value.length === 0) return [];
  return value
    .filter(
      (v): v is Record<string, unknown> => Boolean(v) && typeof v === "object",
    )
    .map((v, i) => ({
      id: typeof v.id === "string" && v.id ? v.id : `hero-stat-${i}`,
      icon: typeof v.icon === "string" ? v.icon : "",
      value: typeof v.value === "string" ? v.value : "",
      label: typeof v.label === "string" ? v.label : "",
    }))
    .filter((s) => s.value && s.label);
}

function whoWeAreFeatures(value: unknown): WhoWeAreData["features"] {
  if (!Array.isArray(value) || value.length === 0) return [];
  return value
    .filter(
      (v): v is Record<string, unknown> => Boolean(v) && typeof v === "object",
    )
    .map((v, i) => ({
      id: typeof v.id === "string" && v.id ? v.id : `feature-${i}`,
      label:
        typeof v.label === "string"
          ? v.label
          : typeof v.title === "string"
            ? v.title
            : "",
    }))
    .filter((f) => f.label);
}

function trustedAvatars(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((v) => {
      if (typeof v === "string" && v.trim()) return v.trim();
      if (v && typeof v === "object") {
        const o = v as Record<string, unknown>;
        if (typeof o.url === "string" && o.url.trim()) return o.url.trim();
        if (typeof o.src === "string" && o.src.trim()) return o.src.trim();
      }
      return "";
    })
    .filter(Boolean);
}

/** Public homepage SEO from `HomeHero.seo`. */
export async function getHomeSeo() {
  const FALLBACK = {
    title: "Empiric Management Solutions | Educate. Empower. Enrich.",
    description:
      "Empiric offers instructor-led Agile, SAFe, Scrum, PMP, Kanban and AI training for professionals, teams, and organizations.",
    keywordsJson: [] as string[],
    canonicalUrl: "/",
    robotsIndex: true,
    robotsFollow: true,
    ogTitle: "Empiric Management Solutions | Educate. Empower. Enrich.",
    ogDescription:
      "Empiric offers instructor-led Agile, SAFe, Scrum, PMP, Kanban and AI training for professionals, teams, and organizations.",
    ogImageUrl: null as string | null,
    ogType: "website",
    twitterCard: "summary_large_image",
    twitterTitle: null as string | null,
    twitterDescription: null as string | null,
    twitterImageUrl: null as string | null,
    structuredDataType: null as string | null,
    structuredDataJson: null as Record<string, unknown> | null,
  };

  try {
    const baseUrl = getApiBaseUrl();
    const res = await fetch(`${baseUrl}/home`, {
      signal: AbortSignal.timeout(2500),
      cache: "no-store",
    });
    if (res.ok) {
      const json = (await res.json()) as {
        success: boolean;
        data?: PublicHome;
      };
      const seo = json.success ? json.data?.hero?.seo : null;
      if (seo) {
        return {
          title: str(seo.title, FALLBACK.title),
          description: str(seo.description, FALLBACK.description),
          keywordsJson: seo.keywordsJson ?? FALLBACK.keywordsJson,
          canonicalUrl: str(seo.canonicalUrl, FALLBACK.canonicalUrl),
          robotsIndex: seo.robotsIndex ?? FALLBACK.robotsIndex,
          robotsFollow: seo.robotsFollow ?? FALLBACK.robotsFollow,
          ogTitle: str(seo.ogTitle, str(seo.title, FALLBACK.ogTitle)),
          ogDescription: str(
            seo.ogDescription,
            str(seo.description, FALLBACK.ogDescription),
          ),
          ogImageUrl: seo.ogImageUrl ?? FALLBACK.ogImageUrl,
          ogType: str(seo.ogType, FALLBACK.ogType),
          twitterCard: str(seo.twitterCard, FALLBACK.twitterCard),
          twitterTitle: seo.twitterTitle,
          twitterDescription: seo.twitterDescription,
          twitterImageUrl: seo.twitterImageUrl ?? FALLBACK.twitterImageUrl,
          structuredDataType:
            seo.structuredDataType ?? FALLBACK.structuredDataType,
          structuredDataJson:
            seo.structuredDataJson ?? FALLBACK.structuredDataJson,
        };
      }
    }
  } catch {
    // fall through
  }

  return FALLBACK;
}

// ---- Header / footer (static site links; courses mega menu + footer paths come from categories) ----

export async function getNavItems(): Promise<NavItem[]> {
  return [
    { type: "link", id: "home", label: "Home", href: "/" },
    {
      type: "dropdown",
      id: "company",
      label: "Company",
      items: [
        { id: "about-us", label: "About Us", href: "/about-us" },
        { id: "about-founder", label: "About Founder", href: "/about-founder" },
        { id: "why-empiric", label: "Why Empiric", href: "/why-empiric" },
        { id: "our-experts", label: "Our Experts", href: "/our-experts" },
        {
          id: "our-communities",
          label: "Our Communities",
          href: "/our-communities",
        },
        { id: "careers", label: "Careers at Empiric", href: "/careers" },
        {
          id: "events-gallery",
          label: "Events Gallery",
          href: "/events-gallery",
        },
      ],
    },
    {
      type: "dropdown",
      id: "services",
      label: "Services",
      items: [
        {
          id: "corporate-training",
          label: "Corporate Training",
          href: "/corporate-training",
        },
        { id: "consulting", label: "Consulting", href: "/consulting" },
        {
          id: "implementation",
          label: "Implementation",
          href: "#",
          items: [
            {
              id: "assurtiv",
              label: "Assurtiv",
              href: "/services/implementation/assurtiv",
            },
          ],
        },
      ],
    },
    {
      type: "dropdown",
      id: "knowledge-center",
      label: "Knowledge Center",
      items: [
        { id: "blogs", label: "Blogs", href: "/blog" },
        { id: "webinars", label: "Webinars", href: "/webinars" },
        { id: "meetups", label: "Meetups", href: "/meetups" },
        { id: "podcasts", label: "Podcasts", href: "/podcasts" },
        { id: "conferences", label: "Conferences", href: "/conferences" },
      ],
    },
    {
      type: "dropdown",
      id: "resources",
      label: "Resources",
      items: [
        {
          id: "placements",
          label: "Placements",
          href: "/resources/placements",
        },
        {
          id: "practice-exams",
          label: "Practice Exams",
          href: "/resources/practice-exams",
        },
        {
          id: "free-ebooks",
          label: "Free E-Books",
          href: "/resources/free-ebooks",
        },
        {
          id: "reference-books",
          label: "Reference Books",
          href: "/resources/reference-books",
        },
        {
          id: "free-tools-and-techniques",
          label: "Free Tools and Techniques",
          href: "/resources/free-tools-and-techniques",
        },
        {
          id: "interview-questions",
          label: "Interview Questions",
          href: "/resources/interview-questions",
        },
        { id: "faqs", label: "FAQs", href: "/faqs" },
      ],
    },
  ];
}

export async function getNavLinks(): Promise<NavLink[]> {
  const items = await getNavItems();
  return items.filter(
    (i): i is { type: "link" } & NavLink => i.type === "link",
  );
}

export async function getNavDropdowns(): Promise<NavDropdown[]> {
  const items = await getNavItems();
  return items.filter(
    (i): i is { type: "dropdown" } & NavDropdown => i.type === "dropdown",
  );
}

// ---- CMS sections (backend only — no static marketing fallbacks) ----

export async function getHeroData(): Promise<HeroData | null> {
  const home = await getPublicHome();
  const hero = home?.hero;
  if (!hero) return null;

  return {
    eyebrow: hero.eyebrow?.trim() || "",
    heading: hero.heading?.trim() || "",
    subtext: hero.subtext?.trim() || "",
    ctaLabel: hero.ctaLabel?.trim() || "",
    ctaHref: hero.ctaHref?.trim() || "/",
    trustedAvatars: trustedAvatars(hero.trustedAvatarsJson),
    trustedLabel: hero.trustedLabel?.trim() || "",
    stats: heroStats(hero.statsJson),
  };
}

export async function getClientLogos(): Promise<ClientLogo[]> {
  const home = await getPublicHome();
  if (!home) return [];
  return home.clientLogos
    .map((logo, index) => ({
      id: `client-logo-${index}`,
      name: logo.name,
      src: logo.url?.trim() || "",
    }))
    .filter((logo) => logo.src);
}

export async function getWhoWeAreData(): Promise<WhoWeAreData | null> {
  const home = await getPublicHome();
  const whoWeAre = home?.whoWeAre;
  if (!whoWeAre) return null;

  return {
    eyebrow: whoWeAre.eyebrow?.trim() || "",
    heading: whoWeAre.heading?.trim() || "",
    paragraphs: strArray(whoWeAre.paragraphsJson, []),
    featuresHeading: whoWeAre.featuresHeading?.trim() || "",
    features: whoWeAreFeatures(whoWeAre.featuresJson),
    ctaLabel: whoWeAre.ctaLabel?.trim() || "",
    ctaHref: whoWeAre.ctaHref?.trim() || "/contact-us",
    perks: [],
    images: {
      primary: whoWeAre.primaryImageUrl?.trim() || "",
      secondary: whoWeAre.secondaryImageUrl?.trim() || "",
    },
  };
}

export async function getStats(): Promise<StatItem[]> {
  const home = await getPublicHome();
  if (!home) return [];
  return home.stats.map((stat, index) => ({
    id: `stat-${index}`,
    icon: stat.icon?.trim() || "",
    value: stat.value,
    label: stat.label,
    variant: stat.variant === "solid" ? "solid" : "outline",
  }));
}

export async function getCourseCategories(): Promise<CourseCategory[]> {
  const { getCourseCategorySlugs, getCategoryPageData } =
    await import("@/data/category");
  const slugs = await getCourseCategorySlugs();
  const fromApi = await Promise.all(
    slugs.map(async (slug) => {
      const page = await getCategoryPageData(slug);
      return {
        id: slug,
        label: page?.category.label || slug,
      } satisfies CourseCategory;
    }),
  );
  return [{ id: "all", label: "All Courses" }, ...fromApi];
}

export async function getCourses(): Promise<Course[]> {
  const { getCategoryCourses, getCourseCategorySlugs } =
    await import("@/data/category");
  const categories = await getCourseCategorySlugs();
  const nested = await Promise.all(
    categories.map((c) => getCategoryCourses(c)),
  );
  return nested.flat();
}

export async function getTeamMembers(): Promise<TeamMember[]> {
  const home = await getPublicHome();
  if (!home) return [];
  return home.team.map((person, index) => mapPerson(person, index, "team"));
}

export async function getExperts(): Promise<Expert[]> {
  const home = await getPublicHome();
  if (!home) return [];
  return home.experts.map((person, index) =>
    mapPerson(person, index, "expert"),
  );
}

export async function getTestimonialsData(): Promise<TestimonialsData> {
  const home = await getPublicHome();
  const testimonials = (home?.testimonials ?? []).map((t, index) => ({
    id: `testimonial-${index}`,
    quote: t.quote,
    name: t.name,
    role: t.role ?? "",
    avatar: t.avatarUrl?.trim() || "",
    linkedinHref: t.linkedinHref?.trim() || "#",
  }));

  const joinedAvatars = testimonials
    .map((t) => t.avatar)
    .filter(Boolean)
    .slice(0, 3);

  return {
    heading: "Students Testimonials",
    description: "",
    joinedAvatars,
    joinedLabel: testimonials.length
      ? `Join ${testimonials.length}+ other students`
      : "",
    testimonials,
  };
}

export async function getTrainingPartners(): Promise<TrainingPartner[]> {
  const home = await getPublicHome();
  if (!home) return [];
  return home.trainingPartners
    .map((partner, index) => ({
      id: `training-partner-${index}`,
      name: partner.name,
      logo: partner.logoUrl?.trim() || "",
    }))
    .filter((p) => p.logo);
}

export async function getFooterData(): Promise<FooterData> {
  const { getCoursesMegaMenuData } = await import("@/data/category");
  const mega = await getCoursesMegaMenuData();

  /** Footer shows all course categories and their published courses dynamically from the backend. */
  const learningPaths = mega.categories
    .filter((category) => category.courses.length > 0)
    .map((category) => ({
      id: category.id,
      heading: category.label,
      links: category.courses.map((course) => ({
        id: course.id,
        label: course.title,
        href: course.href,
      })),
    }));

  const totalCourses = mega.categories.reduce(
    (sum, c) => sum + c.courseCount,
    0,
  );
  const activeProgramsLabel =
    totalCourses > 0 ? `${totalCourses} active programs` : "Active programs";

  return {
    description:
      "Instructor-led Agile, SAFe, Scrum, PMP, Kanban and AI training for professionals, teams, and organizations. Reliable. Every Time.",
    phone: "+91 73 38 38 6668",
    email: "info@empiriclab.in",
    linkGroups: [
      {
        id: "company",
        heading: "Company",
        links: [
          { id: "about-us", label: "About Us", href: "/about-us" },
          {
            id: "about-founder",
            label: "About Our Founder",
            href: "/about-founder",
          },
          { id: "why-empiric", label: "Why Empiric", href: "/why-empiric" },
          {
            id: "our-communities",
            label: "Our Communities",
            href: "/our-communities",
          },
          { id: "careers", label: "Careers", href: "/careers" },
          {
            id: "corporate-training",
            label: "Corporate Training",
            href: "/corporate-training",
          },
          { id: "consulting", label: "Consulting", href: "/consulting" },
          { id: "contact-us", label: "Contact Us", href: "/contact-us" },
        ],
      },
      {
        id: "resources",
        heading: "Resources",
        links: [
          {
            id: "placements",
            label: "Placements",
            href: "/resources/placements",
          },
          {
            id: "events-gallery",
            label: "Events Gallery",
            href: "/events-gallery",
          },
          {
            id: "practice-exams",
            label: "Practice Exams",
            href: "/resources/practice-exams",
          },
          {
            id: "free-ebooks",
            label: "Free E-Books",
            href: "/resources/free-ebooks",
          },
          {
            id: "reference-books",
            label: "Reference Books",
            href: "/resources/reference-books",
          },
          {
            id: "free-tools-and-techniques",
            label: "Free Tools and Techniques",
            href: "/resources/free-tools-and-techniques",
          },
          {
            id: "interview-questions",
            label: "Interview Questions",
            href: "/resources/interview-questions",
          },
          { id: "faqs", label: "FAQs", href: "/faqs" },
        ],
      },
      {
        id: "legal",
        heading: "Legal",
        links: [
          {
            id: "terms",
            label: "Terms and Conditions",
            href: "/terms-conditions",
          },
          { id: "privacy", label: "Privacy Policy", href: "/privacy-policy" },
          {
            id: "refund",
            label: "Cancellations and Refund Policy",
            href: "/cancellations-and-refund-policy",
          },
          {
            id: "grievance",
            label: "Customer Grievance",
            href: "/customer-grievance",
          },
        ],
      },
    ],
    socialLinks: [
      {
        id: "facebook",
        label: "Facebook",
        href: "https://www.facebook.com/empiricmanagementsolutions/",
        icon: "/images/footer/icon-facebook.png",
      },
      {
        id: "x",
        label: "X (Twitter)",
        href: "https://x.com/EmpiricManagem1",
        icon: "/images/footer/icon-x.svg",
      },
      {
        id: "linkedin",
        label: "LinkedIn",
        href: "https://www.linkedin.com/company/empiric-management-solutions/",
        icon: "/images/footer/icon-linkedin.svg",
      },
      {
        id: "youtube",
        label: "YouTube",
        href: "https://www.youtube.com/channel/UCYWDEzwLNjZ_bWkjdQVUPOA/",
        icon: "/images/footer/icon-youtube.svg",
      },
      {
        id: "instagram",
        label: "Instagram",
        href: "https://www.instagram.com/empiricmanagement/",
        icon: "/images/footer/icon-instagram.svg",
      },
    ],
    learningPaths,
    activeProgramsLabel,
    copyright: "© 2026 Empiric Management Solutions. All rights reserved.",
    copyrightContacts: {
      email: "info@empiriclab.in",
      phone: "+91 73 38 38 6668",
      queryLabel: "Drop a Query",
      queryHref: "/contact-us",
    },
  };
}
