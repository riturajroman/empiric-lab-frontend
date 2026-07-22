/**
 * Webinars listing + upcoming detail data.
 * Async getters so each can later swap to a real API without changing pages.
 */
import type {
  RecordedWebinar,
  WebinarEvent,
  WebinarWhyJoinItem,
  WebinarsListingData,
} from "@/types/webinars";

const CARD_IMAGE = "/images/courses/course-photo.jpg";

const DEFAULT_WHY_JOIN: WebinarWhyJoinItem[] = [
  { id: "case-studies", label: "Real-World Case Studies", icon: "caseStudy" },
  { id: "experts", label: "Learn from Industry Experts", icon: "experts" },
  { id: "network", label: "Networking Opportunities", icon: "network" },
  { id: "resources", label: "Free Resources", icon: "resources" },
];

const WHY_REASONS: WebinarsListingData["whyReasons"] = [
  {
    id: "expertise",
    title: "Practitioner-Led Expertise",
    description:
      "Learn exclusive frameworks and delivery practices from certified trainers who work on real programs.",
    icon: "expertise",
  },
  {
    id: "career",
    title: "Smarter Career Decisions",
    description:
      "Discover the right certifications and skill paths so every learning hour moves your career forward.",
    icon: "career",
  },
  {
    id: "confidence",
    title: "Confidence That Compounds",
    description:
      "Interactive sessions help you ask better questions, apply concepts faster, and show up ready in interviews.",
    icon: "confidence",
  },
  {
    id: "accredited",
    title: "Industry-Aligned Learning",
    description:
      "Stay current with accredited, market-relevant topics that mirror what teams and employers expect today.",
    icon: "accredited",
  },
];

const UPCOMING_RAW: Omit<WebinarEvent, "href" | "breadcrumbs">[] = [
  {
    id: "ai-business-operator",
    slug: "ai-business-operator",
    title: "AI Business Operator Masterclass",
    topic: "AI for Delivery Leaders",
    dateLabel: "Jul 25, 2026",
    timeLabel: "03:30 pm – 04:30 pm IST",
    durationLabel: "60 minutes",
    startsAt: "2026-07-25T15:30:00+05:30",
    speaker: {
      name: "Keith Erik Wilson",
      role: "Agile Transformation Coach",
    },
    image: CARD_IMAGE,
    isFree: true,
    description:
      "Discover how delivery leaders can operationalize AI across planning, reporting, and stakeholder communication.",
    headline:
      "Learn How Delivery Leaders Use AI to Plan Faster, Report Clearer, and Stay in Control.",
    facilitator: {
      name: "Keith Erik Wilson",
      credentials: "MBA, ASPC 6.0, PMP, CSM, SAFe SPC",
      bio: "Keith brings 25+ years of coaching, training, and Agile transformation experience. He is consistently ranked among the most engaging facilitators for leaders adopting AI in delivery work.",
    },
    whoShouldAttend: {
      intro:
        "Built for professionals who want practical AI workflows — not theory — for planning and governance.",
      items: [
        "Delivery managers exploring AI-assisted reporting",
        "PMO leads looking for safe adoption guardrails",
        "Scrum Masters and Product Owners improving ceremony prep",
        "Program managers reducing status-update overhead",
        "Anyone unsure where AI belongs in their delivery stack",
      ],
    },
    whatYouGet: [
      "Live demo of AI-assisted delivery workflows",
      "Prompt patterns for status, risk, and stakeholder updates",
      "A practical adoption framework for teams",
      "Guardrails for responsible AI use at work",
      "Q&A with a seasoned transformation coach",
    ],
    whyJoin: DEFAULT_WHY_JOIN,
    agenda: [
      { time: "0–10 min", title: "Welcome & landscape overview" },
      { time: "10–35 min", title: "Live demo: AI-assisted delivery workflows" },
      { time: "35–50 min", title: "Framework for safe team adoption" },
      { time: "50–60 min", title: "Q&A with the trainer" },
    ],
    programOutline: [
      {
        id: "landscape",
        title: "AI Landscape for Delivery Leaders",
        content:
          "Understand where AI creates leverage in planning, reporting, and stakeholder communication — and where human judgment still wins.",
      },
      {
        id: "workflows",
        title: "AI-Assisted Delivery Workflows",
        content:
          "Walk through live prompts and patterns for status packs, risk notes, and meeting prep without losing accuracy.",
      },
      {
        id: "guardrails",
        title: "Adoption Guardrails",
        content:
          "Learn practical policies so teams use AI safely: data boundaries, review loops, and escalation rules.",
      },
      {
        id: "qa",
        title: "Live Q&A",
        content:
          "Bring your real scenarios and leave with next steps tailored to your team context.",
      },
    ],
  },
  {
    id: "pmp-exam-prep",
    slug: "pmp-exam-preparation",
    title: "New PMP Exam Preparation Master Class",
    topic: "Project Management",
    dateLabel: "Jul 28, 2026",
    timeLabel: "07:00 pm – 08:00 pm IST",
    durationLabel: "60 minutes",
    startsAt: "2026-07-28T19:00:00+05:30",
    speaker: {
      name: "Priya Menon",
      role: "PMP Lead Trainer",
    },
    image: CARD_IMAGE,
    isFree: true,
    description:
      "A focused walkthrough of the updated PMP exam pattern, high-yield domains, and a study plan for working professionals.",
    headline:
      "Learn Exactly What the New PMP Exam Demands and How to Pass It the First Time.",
    facilitator: {
      name: "Priya Menon",
      credentials: "MBA, PMP, PMI-ACP, CSM, ASPC 6.0",
      bio: "Priya has coached thousands of PMP candidates through exam changes, ECO updates, and first-attempt strategies. She is known for turning complex domains into clear, exam-ready actions.",
    },
    whoShouldAttend: {
      intro:
        "Ideal for project professionals ready to pursue or upgrade their PMP certification.",
      items: [
        "Project Managers preparing for the new exam",
        "Professionals targeting first-attempt success",
        "Experienced practitioners updating knowledge for the latest ECO",
        "Agile practitioners, Program/Portfolio Managers, Team Leads, and Business Analysts",
        "Anyone unsure about the new PMP Exam Content Outline",
      ],
    },
    whatYouGet: [
      "Full walk-through of the updated PMP Exam Content Outline (ECO)",
      "Guidance on what to expect on test day",
      "Breakdown of candidate requirements and eligibility",
      "Proven techniques for answering situational questions",
      "Insider tips for first-attempt passing",
      "A structured PMP study plan you can start immediately",
    ],
    whyJoin: DEFAULT_WHY_JOIN,
    agenda: [
      { time: "0–15 min", title: "Exam structure & scoring essentials" },
      { time: "15–40 min", title: "Domain deep-dive with sample questions" },
      { time: "40–55 min", title: "Study plan & common pitfalls" },
      { time: "55–60 min", title: "Live Q&A" },
    ],
    programOutline: [
      {
        id: "eco",
        title: "ECO Overview",
        content:
          "Understand the full Exam Content Outline (ECO) and what to expect on test day.",
      },
      {
        id: "eligibility",
        title: "PMP Candidate Requirements and Eligibility",
        content:
          "Clarify experience, education, and application requirements so you know you are ready to apply.",
      },
      {
        id: "techniques",
        title: "Answering Techniques",
        content:
          "Learn proven techniques for situational and multi-choice questions that trip most candidates.",
      },
      {
        id: "agile",
        title: "Mastering Agile for the New PMP Exam",
        content:
          "Connect Agile/hybrid thinking to exam domains so you answer with the mindset PMI expects.",
      },
      {
        id: "domains",
        title: "Exam Domains",
        content:
          "Break down People, Process, and Business Environment with high-yield focus areas.",
      },
      {
        id: "resources",
        title: "Study Resources",
        content:
          "Get a practical study plan and resource stack that fits working professionals.",
      },
    ],
  },
  {
    id: "safe-release-train",
    slug: "safe-release-train-essentials",
    title: "SAFe Release Train Essentials",
    topic: "Scaled Agile",
    dateLabel: "Aug 02, 2026",
    timeLabel: "11:00 am – 12:00 pm IST",
    durationLabel: "60 minutes",
    startsAt: "2026-08-02T11:00:00+05:30",
    speaker: {
      name: "Daniel Ortega",
      role: "SPC & RTE Coach",
    },
    image: CARD_IMAGE,
    isFree: true,
    description:
      "Learn how a well-run ART plans, executes, and inspects value — with practical RTE tips for your next PI.",
    headline:
      "Master How a Release Train Plans, Syncs, and Delivers Value Across Teams.",
    facilitator: {
      name: "Daniel Ortega",
      credentials: "SAFe SPC, RTE, PMP, CSM",
      bio: "Daniel has guided multiple ARTs through PI Planning, risk management, and train health metrics. He focuses on facilitation moves RTEs can use immediately.",
    },
    whoShouldAttend: {
      intro: "Designed for leaders and coaches working in or preparing for a SAFe ART.",
      items: [
        "Release Train Engineers preparing for PI Planning",
        "Scrum Masters and Product Owners on an ART",
        "Program managers moving into scaled delivery",
        "SPC candidates seeking practical ART patterns",
        "Anyone new to SAFe cadence and sync rituals",
      ],
    },
    whatYouGet: [
      "ART roles and cadence clarified",
      "PI Planning facilitation checklist",
      "Metrics that show train health early",
      "Risk and escalation patterns that work",
      "Live Q&A with an experienced RTE coach",
    ],
    whyJoin: DEFAULT_WHY_JOIN,
    agenda: [
      { time: "0–12 min", title: "ART anatomy & success signals" },
      { time: "12–35 min", title: "PI Planning walkthrough" },
      { time: "35–50 min", title: "Syncs, risks, and escalation paths" },
      { time: "50–60 min", title: "Q&A" },
    ],
    programOutline: [
      {
        id: "art",
        title: "ART Anatomy & Success Signals",
        content:
          "Clarify roles, cadence, and the early signals that show a train is healthy — or drifting.",
      },
      {
        id: "pi",
        title: "PI Planning Walkthrough",
        content:
          "A practical facilitation path through PI Planning, from agenda design to dependency mapping.",
      },
      {
        id: "syncs",
        title: "Syncs, Risks & Escalation",
        content:
          "Learn which syncs matter, how to surface risks early, and when to escalate without drama.",
      },
      {
        id: "metrics",
        title: "Train Health Metrics",
        content:
          "Use a short metric set to inspect progress between PIs and coach teams toward flow.",
      },
    ],
  },
  {
    id: "scrum-master-office-hours",
    slug: "scrum-master-office-hours",
    title: "Scrum Master Office Hours",
    topic: "Scrum Practices",
    dateLabel: "Aug 06, 2026",
    timeLabel: "06:00 pm – 07:00 pm IST",
    durationLabel: "60 minutes",
    startsAt: "2026-08-06T18:00:00+05:30",
    speaker: {
      name: "Aakash Srinivasan",
      role: "Professional Scrum Trainer",
    },
    image: CARD_IMAGE,
    isFree: true,
    description:
      "Bring your real Scrum challenges. Workshop facilitation moves, conflict patterns, and Product Owner coaching.",
    headline:
      "Bring Real Scrum Challenges and Leave with Facilitation Moves That Work.",
    facilitator: {
      name: "Aakash Srinivasan",
      credentials: "PST, CSM, CSPO, SAFe SSM",
      bio: "Aakash has trained Scrum Masters across industries and is known for practical office-hour clinics that turn sticky team problems into clear next actions.",
    },
    whoShouldAttend: {
      intro: "Perfect for Scrum Masters and Agile coaches facing real team friction.",
      items: [
        "New Scrum Masters building facilitation confidence",
        "Experienced SMs stuck on ceremony anti-patterns",
        "Coaches supporting Product Owner relationships",
        "Team leads transitioning into servant leadership",
        "Anyone dealing with conflict or low engagement in events",
      ],
    },
    whatYouGet: [
      "Facilitation patterns for sticky ceremonies",
      "Coaching vs managing distinctions that matter",
      "Live troubleshooting of attendee scenarios",
      "Practical scripts for difficult conversations",
      "Resource pack for continued practice",
    ],
    whyJoin: DEFAULT_WHY_JOIN,
    agenda: [
      { time: "0–10 min", title: "Warm-up & common SM anti-patterns" },
      { time: "10–45 min", title: "Live scenario clinic" },
      { time: "45–60 min", title: "Takeaways & resources" },
    ],
    programOutline: [
      {
        id: "antipatterns",
        title: "Common SM Anti-Patterns",
        content:
          "Spot the habits that quietly turn facilitation into management — and how to course-correct.",
      },
      {
        id: "clinic",
        title: "Live Scenario Clinic",
        content:
          "Workshop real attendee scenarios around conflict, ceremony drag, and PO partnership.",
      },
      {
        id: "coaching",
        title: "Coaching Moves",
        content:
          "Practice questions and interventions that help teams own outcomes without you owning the work.",
      },
      {
        id: "resources",
        title: "Takeaways & Resources",
        content:
          "Leave with a short toolkit and reading list to keep improving between sessions.",
      },
    ],
  },
  {
    id: "devops-value-stream",
    slug: "devops-value-stream-mapping",
    title: "DevOps Value Stream Mapping Live",
    topic: "DevOps",
    dateLabel: "Aug 10, 2026",
    timeLabel: "04:00 pm – 05:00 pm IST",
    durationLabel: "60 minutes",
    startsAt: "2026-08-10T16:00:00+05:30",
    speaker: {
      name: "Sara Collins",
      role: "DevOps Transformation Lead",
    },
    image: CARD_IMAGE,
    isFree: true,
    description:
      "Map a real delivery flow end-to-end, spot wait states, and leave with a prioritized improvement backlog.",
    headline:
      "Map Your Delivery Flow, Find the Wait States, and Prioritize What to Fix First.",
    facilitator: {
      name: "Sara Collins",
      credentials: "DevOps Foundation, ITIL, AWS Solutions Architect",
      bio: "Sara has led DevOps transformations for product and platform teams, specializing in value stream mapping that creates actionable improvement backlogs — not wall art.",
    },
    whoShouldAttend: {
      intro: "For engineers, leads, and managers who want faster flow with less guesswork.",
      items: [
        "DevOps and platform engineers",
        "Engineering managers owning delivery metrics",
        "Agile coaches supporting DevOps adoption",
        "Product teams struggling with long lead times",
        "Anyone new to value stream mapping",
      ],
    },
    whatYouGet: [
      "Value stream mapping on a live example",
      "Lead time vs process time explained clearly",
      "Quick wins vs structural fixes prioritized",
      "A template you can reuse with your team",
      "Live Q&A on bottlenecks and metrics",
    ],
    whyJoin: DEFAULT_WHY_JOIN,
    agenda: [
      { time: "0–10 min", title: "Why VSM matters for DevOps" },
      { time: "10–40 min", title: "Live mapping exercise" },
      { time: "40–55 min", title: "Prioritizing bottlenecks" },
      { time: "55–60 min", title: "Q&A" },
    ],
    programOutline: [
      {
        id: "why-vsm",
        title: "Why Value Stream Mapping Matters",
        content:
          "Connect VSM to lead time, flow efficiency, and the metrics leadership actually cares about.",
      },
      {
        id: "live-map",
        title: "Live Mapping Exercise",
        content:
          "Build a real map together — stages, wait states, and handoffs — so the method sticks.",
      },
      {
        id: "prioritize",
        title: "Prioritizing Bottlenecks",
        content:
          "Separate quick wins from structural work and leave with a sequenced improvement backlog.",
      },
      {
        id: "template",
        title: "Reusable Template",
        content:
          "Take home a lightweight template your team can run in the next improvement workshop.",
      },
    ],
  },
  {
    id: "cloud-career-roadmap",
    slug: "cloud-career-roadmap",
    title: "Cloud Career Roadmap for 2026",
    topic: "Cloud & Careers",
    dateLabel: "Aug 14, 2026",
    timeLabel: "08:00 pm – 09:00 pm IST",
    durationLabel: "60 minutes",
    startsAt: "2026-08-14T20:00:00+05:30",
    speaker: {
      name: "Rohan Desai",
      role: "Cloud Architect",
    },
    image: CARD_IMAGE,
    isFree: true,
    description:
      "A pragmatic roadmap for cloud roles in 2026 — skills, certifications, and portfolio projects hiring managers notice.",
    headline:
      "Build a Cloud Career Path That Hiring Managers Actually Notice in 2026.",
    facilitator: {
      name: "Rohan Desai",
      credentials: "AWS SA Pro, Azure Architect, GCP PCA",
      bio: "Rohan mentors engineers into cloud architect and FinOps paths. He focuses on portfolios and certification sequences that compound — not random badge collecting.",
    },
    whoShouldAttend: {
      intro: "For professionals planning a cloud move or leveling up in 2026.",
      items: [
        "Engineers targeting cloud architect roles",
        "IT professionals transitioning into cloud",
        "FinOps-curious practitioners",
        "Mid-career specialists choosing a certification path",
        "Anyone unsure which cloud skills to prioritize",
      ],
    },
    whatYouGet: [
      "Role maps: architect, engineer, FinOps",
      "Certification sequence that compounds",
      "Portfolio projects that prove capability",
      "Interview talking points for cloud roles",
      "A 90-day learning plan template",
    ],
    whyJoin: DEFAULT_WHY_JOIN,
    agenda: [
      { time: "0–15 min", title: "Market demand & role differences" },
      { time: "15–40 min", title: "Skill + cert roadmap" },
      { time: "40–55 min", title: "Portfolio & interview tips" },
      { time: "55–60 min", title: "Q&A" },
    ],
    programOutline: [
      {
        id: "roles",
        title: "Market Demand & Role Differences",
        content:
          "Compare architect, engineer, and FinOps paths so you pick a direction that fits your strengths.",
      },
      {
        id: "roadmap",
        title: "Skill + Certification Roadmap",
        content:
          "Get a sequenced plan of skills and certs that build credibility without wasting months.",
      },
      {
        id: "portfolio",
        title: "Portfolio & Interview Tips",
        content:
          "Learn which projects prove capability and how to talk about them in interviews.",
      },
      {
        id: "plan",
        title: "90-Day Learning Plan",
        content:
          "Leave with a concrete 90-day plan you can start the same week.",
      },
    ],
  },
];

const RECORDED: RecordedWebinar[] = [
  {
    id: "virtual-agile-coach",
    slug: "virtual-agile-coach-training",
    title: "Virtual Agile Coach Free Training Webinar",
    topic: "Agile Coaching",
    speaker: { name: "Aakash Srinivasan", role: "Agile Coach" },
    rating: "4.9",
    durationLabel: "01:12:46",
    image: CARD_IMAGE,
    isFree: true,
    youtubeVideoId: "8jPQjjsBbIc",
  },
  {
    id: "safe-pi-planning",
    slug: "safe-pi-planning-walkthrough",
    title: "SAFe PI Planning Walkthrough",
    topic: "Scaled Agile",
    speaker: { name: "Daniel Ortega", role: "SPC Coach" },
    rating: "4.8",
    durationLabel: "00:58:20",
    image: CARD_IMAGE,
    isFree: true,
    youtubeVideoId: "eIQoJnI2WJg",
  },
  {
    id: "scrum-anti-patterns",
    slug: "scrum-anti-patterns-decoded",
    title: "Scrum Anti-Patterns Decoded",
    topic: "Scrum",
    speaker: { name: "Priya Menon", role: "Scrum Trainer" },
    rating: "4.9",
    durationLabel: "01:05:12",
    image: CARD_IMAGE,
    isFree: true,
    youtubeVideoId: "GduQQyrcwYI",
  },
  {
    id: "devops-metrics-that-matter",
    slug: "devops-metrics-that-matter",
    title: "DevOps Metrics That Actually Matter",
    topic: "DevOps",
    speaker: { name: "Sara Collins", role: "DevOps Lead" },
    rating: "4.7",
    durationLabel: "00:49:35",
    image: CARD_IMAGE,
    isFree: true,
    youtubeVideoId: "2zLQzZE2KAE",
  },
  {
    id: "pmp-exam-changes",
    slug: "pmp-exam-changes-explained",
    title: "PMP Exam Changes Explained",
    topic: "Project Management",
    speaker: { name: "Keith Erik Wilson", role: "PMP Mentor" },
    rating: "4.8",
    durationLabel: "01:18:04",
    image: CARD_IMAGE,
    isFree: true,
    youtubeVideoId: "bEtrgOkXP-k",
  },
  {
    id: "cloud-fundamentals-live",
    slug: "cloud-fundamentals-replay",
    title: "Cloud Fundamentals Live Replay",
    topic: "Cloud",
    speaker: { name: "Rohan Desai", role: "Cloud Architect" },
    rating: "4.9",
    durationLabel: "01:02:41",
    image: CARD_IMAGE,
    isFree: true,
    youtubeVideoId: "ulprqHHWlng",
  },
];

function withUpcomingLinks(
  item: Omit<WebinarEvent, "href" | "breadcrumbs">,
): WebinarEvent {
  return {
    ...item,
    href: `/resources/webinars/${item.slug}`,
    breadcrumbs: [
      { id: "home", label: "Home", href: "/", isHome: true },
      { id: "resources", label: "Resources", href: "/resources" },
      { id: "webinars", label: "Webinars", href: "/resources/webinars" },
      { id: "current", label: item.title },
    ],
  };
}

export async function getWebinarsListingData(): Promise<WebinarsListingData> {
  return {
    whyHeading: "Why Choose Empiric Lab Webinars",
    whySubtext:
      "Live sessions and on-demand recordings designed for professionals who want clarity, credibility, and career momentum.",
    whyReasons: WHY_REASONS,
    upcomingHeading: "Upcoming Webinar Events",
    upcomingSubtext:
      "Reserve your seat for live sessions with practitioners. Free to attend — limited seats each week.",
    upcomingInitialCount: 3,
    upcoming: UPCOMING_RAW.map(withUpcomingLinks),
    recordedHeading: "Recorded Webinar Sessions",
    recordedSubtext:
      "Missed a live session? Watch curated recordings anytime and learn at your own pace.",
    recorded: RECORDED,
    cta: {
      eyebrow: "Want a seat in our next live webinar?",
      heading: "Register for a free session and learn with Empiric experts.",
      ctaLabel: "Reserve My Seat",
      ctaHref: "/contact-us",
    },
  };
}

export async function getUpcomingWebinarSlugs(): Promise<string[]> {
  return UPCOMING_RAW.map((item) => item.slug);
}

export async function getUpcomingWebinarBySlug(
  slug: string,
): Promise<WebinarEvent | null> {
  const item = UPCOMING_RAW.find((w) => w.slug === slug);
  return item ? withUpcomingLinks(item) : null;
}

/** Other upcoming webinars for the detail-page carousel (excludes current). */
export async function getRelatedUpcomingWebinars(
  slug: string,
): Promise<WebinarEvent[]> {
  return UPCOMING_RAW.filter((w) => w.slug !== slug).map(withUpcomingLinks);
}
