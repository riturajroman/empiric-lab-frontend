/**
 * Meetups listing data — async getter ready for API swap.
 */
import type { MeetupsListingData } from "@/types/meetups";

const IMAGE = "/images/courses/course-photo.jpg";

export async function getMeetupsListingData(): Promise<MeetupsListingData> {
  return {
    why: {
      eyebrow: "Community",
      heading: "Why Join Empiric Meetups",
      subtext:
        "Learn in rooms filled with practitioners — not slides alone. Network, ask hard questions, and leave with tactics you can use Monday.",
      items: [
        {
          id: "network",
          title: "Real Networking",
          description:
            "Meet peers, hiring managers, and coaches working through the same delivery challenges.",
          icon: "network",
        },
        {
          id: "practice",
          title: "Practical Topics",
          description:
            "Short talks and roundtables focused on tools, ceremonies, and real program stories.",
          icon: "layers",
        },
        {
          id: "access",
          title: "Expert Access",
          description:
            "Ask trainers and community leaders the questions that never fit into a certification agenda.",
          icon: "mic",
        },
        {
          id: "rhythm",
          title: "Monthly Rhythm",
          description:
            "A steady calendar of city and online meetups so learning stays continuous.",
          icon: "calendar",
        },
      ],
    },
    upcomingHeading: "Upcoming Meetups",
    upcomingSubtext:
      "Reserve a seat for the next city or online meetup. Free for Empiric community members.",
    upcoming: [
      {
        id: "meetup-bangalore-agile",
        slug: "bangalore-agile-roundtable",
        title: "Bangalore Agile Roundtable",
        topic: "Agile Delivery",
        dateLabel: "Aug 08, 2026",
        timeLabel: "06:30 pm – 08:30 pm IST",
        locationLabel: "Koramangala, Bangalore",
        durationLabel: "2 hours",
        image: IMAGE,
        isFree: true,
        href: "/contact-us",
        mode: "offline",
        summary:
          "An evening roundtable for Scrum Masters, Product Owners, and delivery leads to unpack facilitation patterns that unstick real teams.",
        agenda: [
          "Welcome & networking (20 min)",
          "Talk: Facilitation patterns for quiet rooms",
          "Roundtable: Retros that drive change",
          "Open Q&A with coaches",
        ],
        hostName: "Neha Krishnan",
        hostRole: "Agile Coach, Empiric",
        seatsLabel: "40 seats · Limited",
        whatToExpect: [
          "Peer networking with local practitioners",
          "Actionable facilitation takeaways",
          "Light refreshments included",
        ],
      },
      {
        id: "meetup-online-scrum",
        slug: "online-scrum-clinic",
        title: "Online Scrum Clinic",
        topic: "Scrum",
        dateLabel: "Aug 12, 2026",
        timeLabel: "08:00 pm – 09:00 pm IST",
        locationLabel: "Zoom",
        durationLabel: "60 minutes",
        image: IMAGE,
        isFree: true,
        href: "/contact-us",
        mode: "online",
        summary:
          "Bring your Scrum blockers. Live clinic format with rapid coaching on ceremonies, metrics, and stakeholder friction.",
        agenda: [
          "Warm-up poll & context",
          "Clinic cases (live submissions)",
          "Coach playbook: 3 patterns to try",
          "Resources & next meetup preview",
        ],
        hostName: "Arjun Mehta",
        hostRole: "Certified Scrum Trainer",
        seatsLabel: "120 seats · Online",
        whatToExpect: [
          "Live Q&A — submit questions ahead",
          "Recording shared with registrants",
          "Certificate of attendance",
        ],
      },
      {
        id: "meetup-hyderabad-safe",
        slug: "hyderabad-safe-community-night",
        title: "Hyderabad SAFe Community Night",
        topic: "Scaled Agile",
        dateLabel: "Aug 20, 2026",
        timeLabel: "06:00 pm – 08:00 pm IST",
        locationLabel: "HITEC City, Hyderabad",
        durationLabel: "2 hours",
        image: IMAGE,
        isFree: true,
        href: "/contact-us",
        mode: "offline",
        summary:
          "RTEs and Scrum Masters share PI Planning war stories — what failed, what they changed, and how ARTs recovered.",
        agenda: [
          "Community welcome",
          "Case study: Dependency meltdown to recovery",
          "Panel: RTE + SM perspectives",
          "Networking close",
        ],
        hostName: "Sanjay Rao",
        hostRole: "SAFe Program Consultant",
        seatsLabel: "55 seats · Limited",
        whatToExpect: [
          "War-story panel with local ART leaders",
          "PI Planning checklist handout",
          "Networking with Hyderabad delivery teams",
        ],
      },
      {
        id: "meetup-pune-devops",
        slug: "pune-devops-brew",
        title: "Pune DevOps Brew",
        topic: "DevOps",
        dateLabel: "Aug 28, 2026",
        timeLabel: "07:00 pm – 09:00 pm IST",
        locationLabel: "Kalyani Nagar, Pune",
        durationLabel: "2 hours",
        image: IMAGE,
        isFree: true,
        href: "/contact-us",
        mode: "hybrid",
        summary:
          "Casual brew-and-learn on CI/CD, platform ownership, and how Agile teams partner with DevOps without throwing work over the wall.",
        agenda: [
          "Brew & introductions",
          "Demo: Pipeline patterns that scale",
          "Breakout: Team ownership models",
          "Lightning Q&A",
        ],
        hostName: "Priya Deshmukh",
        hostRole: "Platform Engineering Lead",
        seatsLabel: "35 in-room · Hybrid stream",
        whatToExpect: [
          "Live demo + hybrid stream access",
          "Pipeline checklist PDF",
          "Open networking with Pune tech community",
        ],
      },
    ],
    highlightsHeading: "Recent Meetup Highlights",
    highlightsSubtext:
      "Moments from recent community evenings — what was discussed, who led, and the takeaways attendees walked away with.",
    highlights: [
      {
        id: "h1",
        title: "Facilitation Patterns That Unstick Retros",
        topic: "Agile Delivery",
        city: "Bangalore",
        dateLabel: "Jul 12, 2026",
        attendeesLabel: "92 attendees",
        mode: "offline",
        image: IMAGE,
        summary:
          "Practitioners shared facilitation moves for quiet teams and political rooms — from silent brainstorming to decision protocols that stick.",
        hostName: "Neha Krishnan",
        hostRole: "Agile Coach, Empiric",
        takeaways: [
          "3 facilitation moves for quiet rooms",
          "Retro formats that drive action items",
          "Peer networking across 12+ companies",
        ],
        ratingLabel: "4.9 · Highly rated",
      },
      {
        id: "h2",
        title: "PI Planning War Stories",
        topic: "Scaled Agile",
        city: "Online",
        dateLabel: "Jul 05, 2026",
        attendeesLabel: "140 attendees",
        mode: "online",
        image: IMAGE,
        summary:
          "RTEs walked through dependency failures, capacity myths, and what they changed the next PI — with live Q&A from ART leaders.",
        hostName: "Sanjay Rao",
        hostRole: "SAFe Program Consultant",
        takeaways: [
          "Dependency recovery playbook",
          "PI risk board that teams actually use",
          "Recording shared with all registrants",
        ],
        ratingLabel: "4.8 · 140 joined",
      },
      {
        id: "h3",
        title: "Cloud Career Open Mic",
        topic: "Careers",
        city: "Hyderabad",
        dateLabel: "Jun 28, 2026",
        attendeesLabel: "75 attendees",
        mode: "hybrid",
        image: IMAGE,
        summary:
          "Learners and hiring managers swapped portfolio tips, interview loops, and role-mapping advice for cloud and platform careers.",
        hostName: "Priya Nair",
        hostRole: "Career Counsellor",
        takeaways: [
          "Portfolio patterns hiring managers notice",
          "Role-mapping for certification paths",
          "Open mic with local hiring partners",
        ],
        ratingLabel: "4.7 · Hybrid night",
      },
      {
        id: "h4",
        title: "DevOps Brew & Pipeline Patterns",
        topic: "DevOps",
        city: "Pune",
        dateLabel: "Jun 18, 2026",
        attendeesLabel: "68 attendees",
        mode: "hybrid",
        image: IMAGE,
        summary:
          "Platform engineers demoed CI/CD patterns that scale — and how Agile teams partner with DevOps without throwing work over the wall.",
        hostName: "Priya Deshmukh",
        hostRole: "Platform Engineering Lead",
        takeaways: [
          "Pipeline ownership models that stick",
          "Checklist for team-level DevOps maturity",
          "Hybrid stream for remote teammates",
        ],
        ratingLabel: "4.8 · Brew night",
      },
      {
        id: "h5",
        title: "Scrum Clinic: Metrics That Matter",
        topic: "Scrum",
        city: "Online",
        dateLabel: "Jun 10, 2026",
        attendeesLabel: "118 attendees",
        mode: "online",
        image: IMAGE,
        summary:
          "A live clinic on throughput, aging WIP, and stakeholder dashboards — focused on metrics teams can act on, not vanity charts.",
        hostName: "Arjun Mehta",
        hostRole: "Certified Scrum Trainer",
        takeaways: [
          "3 actionable delivery metrics",
          "Stakeholder dashboard template",
          "Recording + clinic notes shared",
        ],
        ratingLabel: "4.9 · Clinic",
      },
    ],
    webinarsHeading: "Prefer Live Online Learning?",
    webinarsSubtext:
      "Join upcoming webinars when you cannot make it to a city meetup.",
    cta: {
      eyebrow: "Want a meetup in your city?",
      heading:
        "Tell us your location and interest — we’ll notify you of the next session.",
      ctaLabel: "Join the Community",
      ctaHref: "/contact-us",
    },
  };
}
