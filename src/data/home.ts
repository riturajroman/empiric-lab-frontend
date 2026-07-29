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
  NavLink,
  PersonCompany,
  StatItem,
  TestimonialsData,
  TeamMember,
  TrainingPartner,
  WhoWeAreData,
} from "@/types/home";
import { getBackendJson, str, strArray } from "@/lib/backend-content";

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

type BackendStat = { label: string; icon: string | null; value: string; variant: string | null };

type BackendPerson = {
  name: string;
  currentRole: string | null;
  qualification: string | null;
  experience: string | null;
  linkedInUrl: string | null;
  about: string | null;
  expertiseJson: unknown;
  workedWithLabel: string | null;
  companiesJson: unknown;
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

function personCompanies(value: unknown): PersonCompany[] {
  if (!Array.isArray(value) || value.length === 0) return [];
  return value
    .filter(
      (v): v is Record<string, unknown> =>
        Boolean(v) &&
        typeof v === "object" &&
        typeof (v as Record<string, unknown>).name === "string" &&
        typeof (v as Record<string, unknown>).logo === "string" &&
        Boolean((v as Record<string, unknown>).logo),
    )
    .map((v, i) => ({
      id: typeof v.id === "string" && v.id ? v.id : `company-${i}`,
      name: v.name as string,
      logo: v.logo as string,
    }));
}

function mapPerson(backend: BackendPerson, index: number, kind: "team" | "expert"): TeamMember {
  return {
    id: `${kind}-${index}`,
    name: backend.name,
    photo: backend.photoUrl ?? "",
    currentRole: backend.currentRole ?? "",
    qualification: backend.qualification ?? "",
    experience: backend.experience ?? "",
    linkedInUrl: backend.linkedInUrl ?? "",
    about: backend.about ?? "",
    expertise: strArray(backend.expertiseJson, []),
    workedWithLabel: backend.workedWithLabel ?? "",
    companies: personCompanies(backend.companiesJson),
  };
}

function heroStats(value: unknown): HeroBadgeStat[] {
  if (!Array.isArray(value) || value.length === 0) return [];
  return value
    .filter((v): v is Record<string, unknown> => Boolean(v) && typeof v === "object")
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
    .filter((v): v is Record<string, unknown> => Boolean(v) && typeof v === "object")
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
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:4000/api/v1";
    const res = await fetch(`${API_BASE_URL}/home`, {
      signal: AbortSignal.timeout(2500),
      cache: "no-store",
    });
    if (res.ok) {
      const json = (await res.json()) as { success: boolean; data?: PublicHome };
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
          ogDescription: str(seo.ogDescription, str(seo.description, FALLBACK.ogDescription)),
          ogImageUrl: seo.ogImageUrl ?? FALLBACK.ogImageUrl,
          ogType: str(seo.ogType, FALLBACK.ogType),
          twitterCard: str(seo.twitterCard, FALLBACK.twitterCard),
          twitterTitle: seo.twitterTitle,
          twitterDescription: seo.twitterDescription,
          twitterImageUrl: seo.twitterImageUrl ?? FALLBACK.twitterImageUrl,
          structuredDataType: seo.structuredDataType ?? FALLBACK.structuredDataType,
          structuredDataJson: seo.structuredDataJson ?? FALLBACK.structuredDataJson,
        };
      }
    }
  } catch {
    // fall through
  }

  return FALLBACK;
}

// ---- Header / footer (still local until navigation module is public-wired) ----

export async function getNavLinks(): Promise<NavLink[]> {
  return [
    { id: "home", label: "Home", href: "/" },
    { id: "corporate-training", label: "Corporate Training", href: "/corporate-training" },
    { id: "consulting", label: "Consulting", href: "/consulting" },
    { id: "blog", label: "Blog", href: "/blog" },
  ];
}

export async function getNavDropdowns(): Promise<NavDropdown[]> {
  return [
    {
      id: "resources",
      label: "Resources",
      items: [
        { id: "reference-books", label: "Reference Books", href: "/resources/reference-books" },
        { id: "interview-questions", label: "Interview Questions", href: "/resources/interview-questions" },
        { id: "webinars", label: "Webinars", href: "/resources/webinars" },
        { id: "practice-exams", label: "Practice Exams", href: "/resources/practice-exams" },
        { id: "placements", label: "Placements", href: "/resources/placements" },
        { id: "meetups", label: "Meetups", href: "/resources/meetups" },
      ],
    },
  ];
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
  return [
    { id: "all", label: "All Courses" },
    { id: "safe", label: "SAFe®" },
    { id: "pmi", label: "PMI" },
    { id: "kanban", label: "Kanban" },
    { id: "agile", label: "Agile" },
  ];
}

export async function getCourses(): Promise<Course[]> {
  const { getCategoryCourses, getCourseCategorySlugs } = await import("@/data/category");
  const categories = await getCourseCategorySlugs();
  const nested = await Promise.all(categories.map((c) => getCategoryCourses(c)));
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
  return home.experts.map((person, index) => mapPerson(person, index, "expert"));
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

  const joinedAvatars = testimonials.map((t) => t.avatar).filter(Boolean).slice(0, 3);

  return {
    heading: "Students Testimonials",
    description: "",
    joinedAvatars,
    joinedLabel: testimonials.length ? `Join ${testimonials.length}+ other students` : "",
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
          { id: "about-founder", label: "About Our Founder", href: "/about-founder" },
          { id: "corporate-training", label: "Corporate Training", href: "/corporate-training" },
          { id: "consulting", label: "Consulting", href: "/consulting" },
          { id: "blogs", label: "Blogs", href: "/blog" },
          { id: "contact-us", label: "Contact Us", href: "/contact-us" },
        ],
      },
      {
        id: "resources",
        heading: "Resources",
        links: [
          { id: "reference-books", label: "Reference Books", href: "/resources/reference-books" },
          { id: "interview-questions", label: "Interview Questions", href: "/resources/interview-questions" },
          { id: "webinars", label: "Webinars", href: "/resources/webinars" },
          { id: "practice-exams", label: "Practice Exams", href: "/resources/practice-exams" },
          { id: "placements", label: "Placements", href: "/resources/placements" },
          { id: "meetups", label: "Meetups", href: "/resources/meetups" },
        ],
      },
      {
        id: "legal",
        heading: "Legal",
        links: [
          { id: "terms", label: "Terms and Conditions", href: "/terms-conditions" },
          { id: "privacy", label: "Privacy Policy", href: "/privacy-policy" },
          { id: "refund", label: "Cancellations and Refund Policy", href: "/cancellations-and-refund-policy" },
          { id: "grievance", label: "Customer Grievance", href: "/customer-grievance" },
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
        href: "https://twitter.com/EmpiricManagem1",
        icon: "/images/footer/icon-x.svg",
      },
      {
        id: "linkedin",
        label: "LinkedIn",
        href: "https://www.linkedin.com/in/empiricmanagement/",
        icon: "/images/footer/icon-linkedin.svg",
      },
      {
        id: "youtube",
        label: "YouTube",
        href: "https://www.youtube.com/channel/UCYWDEzwLNjZ_bWkjdQVUPOA/",
        icon: "/images/footer/icon-youtube.svg",
      },
    ],
    learningPaths: [
      {
        id: "safe",
        heading: "SAFe",
        links: [
          {
            id: "ai-empowered-leading-safe-agilist-certification-training",
            label: "AI-Empowered Leading SAFe® Agilist Certification Training",
            href: "/safe/ai-empowered-leading-safe-agilist-certification-training",
          },
          {
            id: "ai-empowered-safe-scrum-master-certification-training",
            label: "AI-Empowered SAFe® Scrum Master (SSM) Certification Training",
            href: "/safe/ai-empowered-safe-scrum-master-certification-training",
          },
          {
            id: "ai-empowered-safe-popm-certification-training",
            label:
              "AI-Empowered SAFe® Product Owner / Product Manager (POPM) Certification Training",
            href: "/safe/ai-empowered-safe-popm-certification-training",
          },
        ],
      },
      {
        id: "pmi",
        heading: "PMI",
        links: [
          {
            id: "pmp-certification-training",
            label: "Project Management Professional (PMP®) Certification Training",
            href: "/pmi/pmp-certification-training",
          },
          {
            id: "disciplined-agile-leadership-dal-certification-training",
            label: "Disciplined Agile® Leadership (DAL®) Certification Training",
            href: "/pmi/disciplined-agile-leadership-dal-certification-training",
          },
          {
            id: "disciplined-agile-foundations-daf-certification-training",
            label: "Disciplined Agile® Foundations (DAF®) Certification Training",
            href: "/pmi/disciplined-agile-foundations-daf-certification-training",
          },
        ],
      },
      {
        id: "kanban",
        heading: "Kanban",
        links: [
          {
            id: "kanban-system-design-ksd-certification-training",
            label: "Kanban System Design (KSD) Certification Training",
            href: "/kanban/kanban-system-design-ksd-certification-training",
          },
          {
            id: "scrum-better-with-kanban-sbk-certification-training",
            label: "Scrum Better with Kanban (SBK) Certification Training",
            href: "/kanban/scrum-better-with-kanban-sbk-certification-training",
          },
        ],
      },
      {
        id: "agile",
        heading: "Agile",
        links: [
          {
            id: "agile-coaching-icp-acc-certification-training",
            label: "Agile Coaching (ICP-ACC) Certification Training",
            href: "/agile/agile-coaching-icp-acc-certification-training",
          },
        ],
      },
    ],
    activeProgramsLabel: "24 active programs",
    paymentMethods: [
      { id: "amex", name: "American Express", logo: "/images/footer/pay-amex-clean.png" },
      { id: "apple-pay", name: "Apple Pay", logo: "/images/footer/pay-applepay-clean.png" },
      { id: "google-pay", name: "Google Pay", logo: "/images/footer/pay-googlepay-clean.png" },
      { id: "diners", name: "Diners Club", logo: "/images/footer/pay-diners-clean.png" },
      { id: "mastercard", name: "Mastercard", logo: "/images/footer/pay-mastercard-clean.png" },
      { id: "discover", name: "Discover", logo: "/images/footer/pay-discover-clean.png" },
      { id: "visa", name: "Visa", logo: "/images/footer/pay-visa-clean.png" },
      { id: "shop", name: "Shop Pay", logo: "/images/footer/pay-shop-clean.png" },
    ],
    copyrightContacts: {
      email: "info@empiriclab.in",
      phone: "+91 73 38 38 6668",
      queryLabel: "Drop a Query",
      queryHref: "/contact-us",
    },
  };
}
