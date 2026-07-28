/**
 * Homepage content.
 *
 * Every getter here is `async` and returns a `Promise` on purpose: today the
 * data is static, but each function is meant to be swapped out for a real
 * network call (e.g. `fetch('/api/...')`) once the backend endpoints exist,
 * without needing to change any of the section components that consume them.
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

/**
 * Backend wiring (plan "frontend-data-wiring" todo) — `GET /home` (see
 * `backend/src/modules/home/home.service.ts` `getPublicHome()`) backs every
 * getter in this file. Two safety principles hold throughout:
 *
 * 1. Every scalar field is read with a static fallback (`str`/`strArray`
 *    below) — a missing/null backend value renders exactly the original
 *    static string, never blank.
 * 2. Collections (stats/team/experts/testimonials/trainingPartners/
 *    clientLogos) are matched back to their static counterpart by the SAME
 *    natural key the seed script upserts by (`name`/`label`, or
 *    `name`+`quote` for testimonials) — never by array index or backend id
 *    (seed rows get fresh generated UUIDs, not the static "team-1"-style
 *    ids). This means reordering in the Admin Panel is reflected correctly,
 *    and a backend row that doesn't match any known static entry (i.e. an
 *    admin-added new item) still renders using generic fallbacks instead of
 *    being dropped.
 *
 * Images specifically: `HomeWhoWeAre`/`HomeTeamMember`/etc. store media as a
 * bare `mediaId` (MediaAsset FK-by-convention — see `backend/src/lib/
 * media.ts`), which `getPublicHome()` now resolves server-side to a
 * `*Url` field (e.g. `photoUrl`) via `resolveMediaUrls()`. Until
 * `npm run backfill:home-media` has actually been run against the shared
 * Aurora database (uploads the original static images through the real S3 +
 * MediaAsset pipeline once — see that script's header comment), every
 * `*MediaId` is null and every `*Url` resolves to `null`, so images fall
 * back to their static path exactly as before — this file never regresses
 * visually whether or not that backfill has run yet.
 */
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

type BackendHome = {
  hero: BackendHero;
  whoWeAre: BackendWhoWeAre;
  stats: BackendStat[];
  team: BackendPerson[];
  experts: BackendPerson[];
  testimonials: BackendTestimonial[];
  trainingPartners: BackendTrainingPartner[];
  clientLogos: BackendClientLogo[];
};

function getBackendHome() {
  return getBackendJson<BackendHome>("/home");
}

/** Matches backend collection rows back to their static counterpart by a natural key
 * (never array index / backend id — see the file-level comment above). Backend order
 * always wins (so Admin Panel add/remove/reorder is reflected); a backend row with no
 * static match still renders, backfilled with `emptyFallback` for missing sub-fields. */
function mergeByKey<TBackend, TStatic extends { id: string }>(
  backendItems: TBackend[],
  staticItems: TStatic[],
  keyOf: (item: TBackend | TStatic) => string,
  merge: (backend: TBackend, fallback: TStatic) => TStatic,
  emptyFallback: (backend: TBackend, index: number) => TStatic,
): TStatic[] {
  if (backendItems.length === 0) return staticItems;
  const staticByKey = new Map(staticItems.map((item) => [keyOf(item), item]));
  return backendItems.map((backend, index) => {
    const fallback = staticByKey.get(keyOf(backend));
    return fallback ? merge(backend, fallback) : emptyFallback(backend, index);
  });
}

function personCompanies(value: unknown, fallback: PersonCompany[]): PersonCompany[] {
  if (!Array.isArray(value) || value.length === 0) return fallback;
  const valid = value.every(
    (v) =>
      v && typeof v === "object" && typeof (v as Record<string, unknown>).id === "string" &&
      typeof (v as Record<string, unknown>).name === "string" && (v as Record<string, unknown>).name &&
      typeof (v as Record<string, unknown>).logo === "string" && (v as Record<string, unknown>).logo,
  );
  return valid ? (value as PersonCompany[]) : fallback;
}

/** Shared by `getTeamMembers()`/`getExperts()` — both back onto the same `BackendPerson` shape. */
function wirePeople(backendItems: BackendPerson[], staticItems: TeamMember[], defaultPhoto: string): TeamMember[] {
  return mergeByKey(
    backendItems,
    staticItems,
    (item) => item.name,
    (backend, fallback) => ({
      ...fallback,
      name: str(backend.name, fallback.name),
      photo: str(backend.photoUrl, fallback.photo),
      currentRole: str(backend.currentRole, fallback.currentRole),
      qualification: str(backend.qualification, fallback.qualification),
      experience: str(backend.experience, fallback.experience),
      linkedInUrl: str(backend.linkedInUrl, fallback.linkedInUrl),
      about: str(backend.about, fallback.about),
      expertise: strArray(backend.expertiseJson, fallback.expertise),
      workedWithLabel: str(backend.workedWithLabel, fallback.workedWithLabel),
      companies: personCompanies(backend.companiesJson, fallback.companies),
    }),
    (backend, index) => ({
      id: `person-${index}`,
      name: backend.name,
      photo: backend.photoUrl ?? defaultPhoto,
      currentRole: backend.currentRole ?? "",
      qualification: backend.qualification ?? "",
      experience: backend.experience ?? "",
      linkedInUrl: backend.linkedInUrl ?? "",
      about: backend.about ?? "",
      expertise: strArray(backend.expertiseJson, []),
      workedWithLabel: backend.workedWithLabel ?? "",
      companies: personCompanies(backend.companiesJson, []),
    }),
  );
}

/** Backend `statsJson`/`featuresJson` are admin-editable free-form JSON (see
 * `JsonField` in the Admin Panel) — validate the full shape before trusting
 * it, otherwise fall back entirely rather than rendering a stat with a
 * missing icon or a feature with no label. */
function heroStats(value: unknown, fallback: HeroBadgeStat[]): HeroBadgeStat[] {
  if (!Array.isArray(value) || value.length === 0) return fallback;
  const valid = value.every(
    (v) =>
      v && typeof v === "object" && typeof (v as Record<string, unknown>).id === "string" &&
      typeof (v as Record<string, unknown>).icon === "string" && (v as Record<string, unknown>).icon &&
      typeof (v as Record<string, unknown>).value === "string" && (v as Record<string, unknown>).value &&
      typeof (v as Record<string, unknown>).label === "string" && (v as Record<string, unknown>).label,
  );
  return valid ? (value as HeroBadgeStat[]) : fallback;
}

function whoWeAreFeatures(value: unknown, fallback: WhoWeAreData["features"]): WhoWeAreData["features"] {
  if (!Array.isArray(value) || value.length === 0) return fallback;
  const valid = value.every(
    (v) => v && typeof v === "object" && typeof (v as Record<string, unknown>).id === "string" && typeof (v as Record<string, unknown>).label === "string" && (v as Record<string, unknown>).label,
  );
  return valid ? (value as WhoWeAreData["features"]) : fallback;
}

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

export async function getHeroData(): Promise<HeroData> {
  const STATIC: HeroData = {
    eyebrow: "Your Trusted Global Learning Partner",
    heading: "The only way to win is to learn faster than anyone else",
    subtext:
      "Knowledge is the foundation of your future, and skills will elevate you to greater heights.",
    ctaLabel: "Explore Our Courses",
    ctaHref: "/safe",
    trustedAvatars: [
      "/images/hero/avatar-1.jpg",
      "/images/hero/avatar-2.jpg",
      "/images/hero/avatar-3.jpg",
      "/images/hero/avatar-4.jpg",
    ],
    trustedLabel: "Trusted by 3k+ Students Globally",
    stats: [
      { id: "success-rate", icon: "/images/hero/icon-medal.svg", value: "100%", label: "Success rate" },
      { id: "careers", icon: "/images/hero/icon-bag.svg", value: "4,00,000+", label: "Careers advanced" },
      { id: "hiring-partners", icon: "/images/hero/icon-people.svg", value: "1,000 +", label: "Hiring partners" },
      { id: "average-hike", icon: "/images/hero/icon-graph.svg", value: "45 %", label: "Average Hike" },
    ],
  };

  const home = await getBackendHome();
  const hero = home?.hero;
  if (!hero) return STATIC;

  return {
    eyebrow: str(hero.eyebrow, STATIC.eyebrow),
    heading: str(hero.heading, STATIC.heading),
    subtext: str(hero.subtext, STATIC.subtext),
    ctaLabel: str(hero.ctaLabel, STATIC.ctaLabel),
    ctaHref: str(hero.ctaHref, STATIC.ctaHref),
    trustedAvatars: strArray(hero.trustedAvatarsJson, STATIC.trustedAvatars),
    trustedLabel: str(hero.trustedLabel, STATIC.trustedLabel),
    stats: heroStats(hero.statsJson, STATIC.stats),
  };
}

export async function getClientLogos(): Promise<ClientLogo[]> {
  const STATIC: ClientLogo[] = [
    { id: "deloitte", name: "Deloitte", src: "/images/logos/deloitte.png" },
    { id: "mercedes-benz", name: "Mercedes-Benz", src: "/images/logos/mercedes.png" },
    { id: "cognizant", name: "Cognizant", src: "/images/logos/cognizant.png" },
    { id: "tcs", name: "Tata Consultancy Services", src: "/images/logos/tcs.png" },
  ];

  const home = await getBackendHome();
  if (!home) return STATIC;
  return mergeByKey(
    home.clientLogos,
    STATIC,
    (item) => item.name,
    (backend, fallback) => ({ ...fallback, name: str(backend.name, fallback.name), src: str(backend.url, fallback.src) }),
    (backend, index) => ({ id: `client-logo-${index}`, name: backend.name, src: backend.url ?? "" }),
  );
}

export async function getWhoWeAreData(): Promise<WhoWeAreData> {
  const STATIC: WhoWeAreData = {
    eyebrow: "About Us",
    heading: "Who Are We?",
    paragraphs: [
      "Empiric Management Solutions is a trusted global provider of professional training, certification, and consulting services. We help individuals, teams, and organizations build future-ready skills through internationally recognized certification programs, practical learning experiences, and expert-led coaching.",
      "Our mission is to bridge the gap between knowledge and real-world application by delivering high-quality learning solutions that drive career advancement, organizational agility, and business transformation.",
      "From Agile and Project Management to Leadership, AI, DevOps, and Digital Transformation, our programs are designed to deliver measurable business value and lasting professional growth.",
    ],
    featuresHeading: "Globally Recognized Certification Training",
    features: [
      { id: "expertise", label: "25+ Years of Combined Industry Expertise" },
      { id: "trainers", label: "Certified Trainers & Industry Consultants" },
      { id: "corporate", label: "Corporate Learning & Digital Transformation" },
      { id: "flexible", label: "Flexible Online, Classroom & Onsite Training" },
      { id: "hands-on", label: "Practical, Hands-on Learning Experience" },
    ],
    ctaLabel: "Contact Us",
    ctaHref: "/contact-us",
    perks: [
      { id: "best-mentors", icon: "/images/whoweare/icon-people.svg", title: "BEST", subtitle: "Mentors" },
      { id: "video-lessons", icon: "/images/whoweare/icon-video-1.svg", title: "VIDEO", subtitle: "Lessons" },
    ],
    images: {
      // Top-right overlapping portrait (white border)
      primary: "/images/whoweare/photo-3.png",
      // Bottom-left base portrait
      secondary: "/images/whoweare/photo-2.png",
    },
  };

  const home = await getBackendHome();
  const whoWeAre = home?.whoWeAre;
  if (!whoWeAre) return STATIC;

  return {
    eyebrow: str(whoWeAre.eyebrow, STATIC.eyebrow),
    heading: str(whoWeAre.heading, STATIC.heading),
    paragraphs: strArray(whoWeAre.paragraphsJson, STATIC.paragraphs),
    featuresHeading: str(whoWeAre.featuresHeading, STATIC.featuresHeading),
    features: whoWeAreFeatures(whoWeAre.featuresJson, STATIC.features),
    ctaLabel: str(whoWeAre.ctaLabel, STATIC.ctaLabel),
    ctaHref: str(whoWeAre.ctaHref, STATIC.ctaHref),
    // perks stay static — no backend field for these yet (tracked as a follow-up).
    perks: STATIC.perks,
    images: {
      primary: str(whoWeAre.primaryImageUrl, STATIC.images.primary),
      secondary: str(whoWeAre.secondaryImageUrl, STATIC.images.secondary),
    },
  };
}

export async function getStats(): Promise<StatItem[]> {
  const STATIC: StatItem[] = [
    { id: "people-trained", icon: "/images/stats/icon-people-star.svg", value: "5000+", label: "Number of people trained", variant: "outline" },
    { id: "countries", icon: "/images/stats/icon-flag.svg", value: "20+", label: "Countries Covered", variant: "outline" },
    { id: "pass-rate", icon: "/images/stats/icon-certificate.svg", value: "99%", label: "Certification pass rate", variant: "solid" },
    { id: "experience", icon: "/images/stats/icon-bag.svg", value: "23+", label: "Year of experience", variant: "solid" },
  ];

  const home = await getBackendHome();
  if (!home) return STATIC;
  return mergeByKey(
    home.stats,
    STATIC,
    (item) => item.label,
    (backend, fallback) => ({
      ...fallback,
      icon: str(backend.icon, fallback.icon),
      value: str(backend.value, fallback.value),
      label: str(backend.label, fallback.label),
      variant: backend.variant === "outline" || backend.variant === "solid" ? backend.variant : fallback.variant,
    }),
    (backend, index) => ({
      id: `stat-${index}`,
      icon: backend.icon ?? "",
      value: backend.value,
      label: backend.label,
      variant: backend.variant === "outline" || backend.variant === "solid" ? backend.variant : "outline",
    }),
  );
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

/** One record powers both the card and the detail modal */
export async function getTeamMembers(): Promise<TeamMember[]> {
  const STATIC: TeamMember[] = [
    {
      id: "team-1",
      name: "Cristina Shuval",
      photo: "/images/team/photo-cutout.png",
      currentRole: "Project Managment",
      qualification: "PMP, CSM, MBA",
      experience: "12 Years",
      linkedInUrl: "https://www.linkedin.com/",
      about:
        "Cristina leads delivery programs across global teams, helping organisations adopt modern project practices and ship outcomes with clarity and pace.",
      expertise: [
        "Project Portfolio Management",
        "Agile Methodologies",
        "Stakeholder Management",
        "SDLC",
        "Risk Management",
      ],
      workedWithLabel: "He has worked with",
      companies: [
        { id: "deloitte", name: "Deloitte", logo: "/images/logos/deloitte.png" },
        { id: "tcs", name: "TCS", logo: "/images/logos/tcs.png" },
        { id: "cognizant", name: "Cognizant", logo: "/images/logos/cognizant.png" },
      ],
    },
    {
      id: "team-2",
      name: "Michael Carter",
      photo: "/images/team/photo-cutout.png",
      currentRole: "Agile Coach",
      qualification: "ICP-ACC, CSP-SM",
      experience: "15 Years",
      linkedInUrl: "https://www.linkedin.com/",
      about:
        "Michael coaches leadership and delivery teams on Agile ways of working, focusing on sustainable flow, team health, and measurable improvement.",
      expertise: [
        "Agile Coaching",
        "Scrum",
        "Kanban",
        "Team Facilitation",
        "Change Management",
      ],
      workedWithLabel: "He has worked with",
      companies: [
        { id: "mercedes", name: "Mercedes-Benz", logo: "/images/logos/mercedes.png" },
        { id: "deloitte", name: "Deloitte", logo: "/images/logos/deloitte.png" },
      ],
    },
    {
      id: "team-3",
      name: "Amara Singh",
      photo: "/images/team/photo-cutout.png",
      currentRole: "Scrum Master",
      qualification: "CSM, CSPO",
      experience: "9 Years",
      linkedInUrl: "https://www.linkedin.com/",
      about:
        "Amara enables cross-functional squads to deliver iteratively, remove blockers early, and keep product outcomes aligned with business goals.",
      expertise: [
        "Scrum",
        "Sprint Planning",
        "Retrospectives",
        "Servant Leadership",
        "Jira",
      ],
      workedWithLabel: "He has worked with",
      companies: [
        { id: "tcs", name: "TCS", logo: "/images/logos/tcs.png" },
        { id: "cognizant", name: "Cognizant", logo: "/images/logos/cognizant.png" },
        { id: "mercedes", name: "Mercedes-Benz", logo: "/images/logos/mercedes.png" },
      ],
    },
    {
      id: "team-4",
      name: "Daniel Osei",
      photo: "/images/team/photo-cutout.png",
      currentRole: "Program Manager",
      qualification: "PgMP, SAFe SPC",
      experience: "18 Years",
      linkedInUrl: "https://www.linkedin.com/",
      about:
        "Daniel coordinates multi-team programs, aligning roadmaps, governance, and delivery so complex initiatives stay on track from kickoff to release.",
      expertise: [
        "Program Management",
        "SAFe",
        "Governance",
        "Release Train",
        "Cross-team Coordination",
      ],
      workedWithLabel: "He has worked with",
      companies: [
        { id: "cognizant", name: "Cognizant", logo: "/images/logos/cognizant.png" },
        { id: "deloitte", name: "Deloitte", logo: "/images/logos/deloitte.png" },
        { id: "tcs", name: "TCS", logo: "/images/logos/tcs.png" },
        { id: "mercedes", name: "Mercedes-Benz", logo: "/images/logos/mercedes.png" },
      ],
    },
  ];

  const home = await getBackendHome();
  if (!home) return STATIC;
  return wirePeople(home.team, STATIC, "/images/team/photo-cutout.png");
}

export async function getExperts(): Promise<Expert[]> {
  const STATIC: TeamMember[] = [
    {
      id: "expert-1",
      name: "Cristina Shuval",
      photo: "/images/experts/photo-cutout.png",
      currentRole: "Project Managment",
      qualification: "PMP, CST",
      experience: "14 Years",
      linkedInUrl: "https://www.linkedin.com/",
      about:
        "Cristina is a delivery expert who partners with enterprises to modernise project operating models and build high-performing delivery cultures.",
      expertise: [
        "Project Portfolio Management",
        "Agile Methodologies",
        "Unix",
        "SDLC",
        "Agile and Scrum",
      ],
      workedWithLabel: "He has worked with",
      companies: [
        { id: "deloitte", name: "Deloitte", logo: "/images/logos/deloitte.png" },
        { id: "mercedes", name: "Mercedes-Benz", logo: "/images/logos/mercedes.png" },
      ],
    },
    {
      id: "expert-2",
      name: "Rohan Mehta",
      photo: "/images/experts/photo-cutout.png",
      currentRole: "SAFe Consultant",
      qualification: "SAFe SPC, SSM",
      experience: "16 Years",
      linkedInUrl: "https://www.linkedin.com/",
      about:
        "Rohan helps organisations scale Agile with SAFe, standing up ARTs, clarifying roles, and improving value-stream flow across portfolios.",
      expertise: [
        "SAFe",
        "Value Stream Mapping",
        "ART Launch",
        "Lean Portfolio",
        "Agile Leadership",
      ],
      workedWithLabel: "He has worked with",
      companies: [
        { id: "tcs", name: "TCS", logo: "/images/logos/tcs.png" },
        { id: "deloitte", name: "Deloitte", logo: "/images/logos/deloitte.png" },
        { id: "cognizant", name: "Cognizant", logo: "/images/logos/cognizant.png" },
      ],
    },
    {
      id: "expert-3",
      name: "Elena Fischer",
      photo: "/images/experts/photo-cutout.png",
      currentRole: "Kanban Trainer",
      qualification: "AKT, KMP",
      experience: "11 Years",
      linkedInUrl: "https://www.linkedin.com/",
      about:
        "Elena trains teams on Kanban systems, visual management, and continuous improvement so work becomes more predictable and transparent.",
      expertise: [
        "Kanban",
        "Flow Metrics",
        "WIP Limits",
        "Service Delivery",
        "Continuous Improvement",
      ],
      workedWithLabel: "He has worked with",
      companies: [
        { id: "mercedes", name: "Mercedes-Benz", logo: "/images/logos/mercedes.png" },
        { id: "cognizant", name: "Cognizant", logo: "/images/logos/cognizant.png" },
      ],
    },
    {
      id: "expert-4",
      name: "James Okafor",
      photo: "/images/experts/photo-cutout.png",
      currentRole: "DevOps Lead",
      qualification: "AWS SA, CKA",
      experience: "13 Years",
      linkedInUrl: "https://www.linkedin.com/",
      about:
        "James designs CI/CD platforms and platform-engineering practices that help product teams ship safely and frequently in cloud environments.",
      expertise: [
        "CI/CD",
        "Kubernetes",
        "Cloud Architecture",
        "Infrastructure as Code",
        "SRE Practices",
      ],
      workedWithLabel: "He has worked with",
      companies: [
        { id: "cognizant", name: "Cognizant", logo: "/images/logos/cognizant.png" },
        { id: "tcs", name: "TCS", logo: "/images/logos/tcs.png" },
        { id: "mercedes", name: "Mercedes-Benz", logo: "/images/logos/mercedes.png" },
        { id: "deloitte", name: "Deloitte", logo: "/images/logos/deloitte.png" },
      ],
    },
  ];

  const home = await getBackendHome();
  if (!home) return STATIC;
  return wirePeople(home.experts, STATIC, "/images/experts/photo-cutout.png");
}

export async function getTestimonialsData(): Promise<TestimonialsData> {
  const STATIC: TestimonialsData = {
    heading: "Students Testimonials",
    description:
      "Discover how thousands of learners are transforming their educational journeys through EduFlow’s immersive platform.",
    joinedAvatars: [
      "/images/testimonials/avatar-strip-1.jpg",
      "/images/testimonials/avatar-strip-2.jpg",
      "/images/testimonials/avatar-strip-3.jpg",
    ],
    joinedLabel: "Join 12k+ other students",
    testimonials: [
      {
        id: "testimonial-1",
        quote:
          "\"Hi, I'm Jordan. Since taking these online courses, it helped me to change my life forever. I can learn new skills more easily and quickly.\"",
        name: "Jordan Smith",
        role: "Math Student",
        avatar: "/images/testimonials/avatar-card.jpg",
        linkedinHref: "#",
      },
      {
        id: "testimonial-2",
        quote:
          "\"Hi, I'm Taylor, and these courses have really helped me improve my work. They saved me time and refreshed my knowledge.\"",
        name: "Taylor Brooks",
        role: "Math Student",
        avatar: "/images/testimonials/avatar-card.jpg",
        linkedinHref: "#",
      },
      {
        id: "testimonial-3",
        quote:
          "\"Hello! My name is Ming-er. I absolutely love these online courses. They have improved my learning experience to new heights.\"",
        name: "Ming-er Chen",
        role: "Math Student",
        avatar: "/images/testimonials/avatar-card.jpg",
        linkedinHref: "#",
      },
      {
        id: "testimonial-4",
        quote:
          "\"These sessions gave me clarity on Agile delivery. I now lead my squad with more confidence and much better outcomes.\"",
        name: "Aisha Khan",
        role: "Product Owner",
        avatar: "/images/testimonials/avatar-strip-1.jpg",
        linkedinHref: "#",
      },
      {
        id: "testimonial-5",
        quote:
          "\"Practical, mentor-led, and career-focused. Empiric helped me land a stronger role within months of finishing.\"",
        name: "Carlos Mendes",
        role: "Scrum Master",
        avatar: "/images/testimonials/avatar-strip-2.jpg",
        linkedinHref: "#",
      },
      {
        id: "testimonial-6",
        quote:
          "\"I finally understood SAFe in a real-world context. The instructors made complex ideas simple and actionable.\"",
        name: "Priya Nair",
        role: "Program Analyst",
        avatar: "/images/testimonials/avatar-strip-3.jpg",
        linkedinHref: "#",
      },
    ],
  };

  const home = await getBackendHome();
  if (!home) return STATIC;
  return {
    // No backend field yet for the wrapper heading/description/joined-avatars copy
    // (tracked as a follow-up) — only the per-testimonial cards below are wired.
    ...STATIC,
    testimonials: mergeByKey(
      home.testimonials,
      STATIC.testimonials,
      (item) => item.name,
      (backend, fallback) => ({
        ...fallback,
        quote: str(backend.quote, fallback.quote),
        name: str(backend.name, fallback.name),
        role: str(backend.role, fallback.role),
        avatar: str(backend.avatarUrl, fallback.avatar),
        linkedinHref: str(backend.linkedinHref, fallback.linkedinHref),
      }),
      (backend, index) => ({
        id: `testimonial-${index}`,
        quote: backend.quote,
        name: backend.name,
        role: backend.role ?? "",
        avatar: backend.avatarUrl ?? "",
        linkedinHref: backend.linkedinHref ?? "#",
      }),
    ),
  };
}

export async function getTrainingPartners(): Promise<TrainingPartner[]> {
  const STATIC: TrainingPartner[] = [
    { id: "ltp", name: "Scrum Alliance LTP", logo: "/images/partner/1.png" },
    { id: "scrum-alliance", name: "Scrum Alliance", logo: "/images/partner/2.png" },
    { id: "ptp", name: "PTP", logo: "/images/partner/3.png" },
    { id: "platinum-spct", name: "Platinum SPCT", logo: "/images/partner/4.png" },
    { id: "pmi", name: "PMI", logo: "/images/partner/5.png" },
    { id: "axelos", name: "Axelos", logo: "/images/partner/6.png" },
    { id: "peoplecert", name: "PeopleCert", logo: "/images/partner/7.png" },
    { id: "scrum-org", name: "Scrum.org", logo: "/images/partner/8.png" },
  ];

  const home = await getBackendHome();
  if (!home) return STATIC;
  return mergeByKey(
    home.trainingPartners,
    STATIC,
    (item) => item.name,
    (backend, fallback) => ({ ...fallback, name: str(backend.name, fallback.name), logo: str(backend.logoUrl, fallback.logo) }),
    (backend, index) => ({ id: `training-partner-${index}`, name: backend.name, logo: backend.logoUrl ?? "" }),
  );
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
