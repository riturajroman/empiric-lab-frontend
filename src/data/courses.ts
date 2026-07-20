/**
 * Course page content.
 *
 * Every getter is `async` and returns a `Promise` so each function can later
 * be swapped for a real API call without changing the section components.
 */
import type { CourseHeroData } from "@/types/courses";

export async function getCourseHeroData(): Promise<CourseHeroData> {
  return {
    breadcrumbs: [
      { id: "home", label: "Home", href: "/", isHome: true },
      { id: "safe", label: "SAFe", href: "/courses/safe" },
      {
        id: "current",
        label: "AI-Empowered Leading SAFe Certification Training",
      },
    ],
    badge: "OFFICIAL SAFe® CERTIFICATION COURSE",
    titleBefore: "AI-Empowered Leading ",
    titleHighlight: "SAFe®",
    titleAfter: " Certification Training",
    description:
      "Connect strategy with execution. Lead with agility. Future-proof your career with the SAFe® Agilist credential.",
    infoItems: [
      { id: "duration", icon: "clock", tone: "purple", label: "Duration", value: "2 Days" },
      { id: "format", icon: "monitor", tone: "orange", label: "Format", value: "Live Online" },
      { id: "learning", icon: "user", tone: "blue", label: "Learning", value: "Instructor-led" },
      {
        id: "credential",
        icon: "shield",
        tone: "teal",
        label: "Credential",
        value: "SAFe® Agilist",
      },
    ],
    primaryCta: {
      label: "View Upcoming Dates",
      href: "#upcoming-dates",
    },
    secondaryCta: {
      label: "Download Course Brochure",
      href: "#brochure",
    },
    highlights: [
      "2-day Leading SAFe training designed for SAFe 6.0 Agilist certification preparation",
      "Covers the Scaled Agile Framework, SAFe principles, Lean-Agile mindset, and business agility",
      "Includes SAFe Agilist certification exam fee and SAFe Studio learning access",
      "Designed for SAFe 6.0 Agilist certification preparation",
      "Covers the Scaled Agile Framework, SAFe principles, Lean-Agile mindset, and business agility",
    ],
    pricingCard: {
      image: "/images/course-detail/hero.jpg",
      imageAlt: "Professional reviewing analytics during live training",
      liveBadge: "LIVE, PRACTITIONER-LED TRAINING",
      feeLabel: "COURSE FEE",
      price: 35400,
      examFeeBadge: "Exam fee included",
      features: [
        {
          id: "workbook",
          icon: "book",
          tone: "purple",
          label: "Official course workbook and SAFe Studio access",
        },
        {
          id: "practice",
          icon: "users",
          tone: "orange",
          label: "Practice support and guided learning preparation",
        },
        {
          id: "pathway",
          icon: "shield",
          tone: "teal",
          label: "SAFe Agilist credential pathway",
        },
      ],
      ctaLabel: "Check Schedule & Enroll",
      ctaHref: "#enroll",
      noPrereqLabel: "No prerequisites required",
      advisorLabel: "Advisor support available",
    },
    trustBar: {
      stats: [
        {
          id: "rating",
          icon: "star",
          tone: "purple",
          value: "4.9/5",
          label: "Learner Rating",
          showStars: true,
        },
        {
          id: "learners",
          icon: "users",
          tone: "purple",
          value: "10,000+",
          label: "Learners Worldwide",
        },
        {
          id: "mode",
          icon: "live",
          tone: "green",
          value: "Live",
          label: "Instructor-Led",
        },
      ],
      trustedLabel: "The most trusted certification by leading organizations",
      logos: [
        { id: "intel", name: "Intel", src: "" },
        { id: "dell", name: "Dell", src: "" },
        { id: "cisco", name: "Cisco", src: "" },
        { id: "siemens", name: "Siemens", src: "" },
      ],
    },
    guaranteeBar: {
      guaranteeTitle: "7-Day Learning Guarantee",
      guaranteeDescription:
        "Not satisfied? Get a full refund within 7 days of your purchase.",
      partnerTitle: "Official SAFe® Partner",
      partnerDescription: "Delivered by experienced SAFe® Program Consultants.",
      partnerLogo: "",
      partnerLogoAlt: "SAFe Provided by Scaled Agile",
    },
  };
}
