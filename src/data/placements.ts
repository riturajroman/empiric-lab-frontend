/**
 * Placements listing data — async getter ready for API swap.
 */
import type { PlacementsListingData } from "@/types/placements";

export async function getPlacementsListingData(): Promise<PlacementsListingData> {
  return {
    why: {
      eyebrow: "Career Outcomes",
      heading: "How Empiric Placement Support Works",
      subtext:
        "A structured pathway from certification readiness to hiring conversations — the same model modern career academies use, tailored to Agile and delivery roles.",
      items: [
        {
          id: "profile",
          title: "Profile & Role Mapping",
          description:
            "We align your skills, certifications, and experience to roles hiring partners actually open.",
          icon: "target",
        },
        {
          id: "readiness",
          title: "Interview Readiness",
          description:
            "Mock interviews, question banks, and coach feedback so you walk in prepared — not guessing.",
          icon: "sparkles",
        },
        {
          id: "visibility",
          title: "Hiring Visibility",
          description:
            "Get introduced to partner openings and recruiter conversations that match your pathway.",
          icon: "handshake",
        },
        {
          id: "guidance",
          title: "Offer Guidance",
          description:
            "Counsellors stay with you through shortlists, offer talks, and early-role confidence.",
          icon: "users",
        },
      ],
    },
    stories: {
      heading: "Placement Success Stories",
      description:
        "Real professionals who used Empiric training and placement support to land stronger roles.",
      items: [
        {
          id: "story-1",
          quote:
            "The interview practice and counsellor check-ins made my transition into a Scrum Master role feel structured — not lucky.",
          name: "Ananya Sharma",
          role: "Scrum Master",
          avatar: "/images/testimonials/avatar-card.jpg",
          linkedinHref: "https://www.linkedin.com/",
          company: "FinServe Digital",
          packageLabel: "₹18 LPA",
          transitionLabel: "BA → Scrum Master",
        },
        {
          id: "story-2",
          quote:
            "Empiric connected me to the right ART conversations. I walked into interviews already speaking the language of scaled delivery.",
          name: "Rahul Mehta",
          role: "Release Train Engineer",
          avatar: "/images/testimonials/avatar-strip-1.jpg",
          linkedinHref: "https://www.linkedin.com/",
          company: "Northwave Systems",
          packageLabel: "₹32 LPA",
          transitionLabel: "SM → RTE",
        },
        {
          id: "story-3",
          quote:
            "The roadmap and placement guidance helped me target roles that matched my certification — not random applications.",
          name: "Priya Nair",
          role: "Cloud Analyst",
          avatar: "/images/testimonials/avatar-strip-2.jpg",
          linkedinHref: "https://www.linkedin.com/",
          company: "Orbit Cloud Labs",
          packageLabel: "₹14 LPA",
          transitionLabel: "Career switch → Cloud",
        },
        {
          id: "story-4",
          quote:
            "Mock interviews exposed gaps I could fix quickly. Within weeks I had two product owner shortlists.",
          name: "Vikram Joshi",
          role: "Product Owner",
          avatar: "/images/testimonials/avatar-strip-3.jpg",
          linkedinHref: "https://www.linkedin.com/",
          company: "Helix Delivery",
          packageLabel: "₹24 LPA",
          transitionLabel: "Analyst → Product Owner",
        },
        {
          id: "story-5",
          quote:
            "I finally understood how to position my SAFe work for hiring managers — the placement team made that translation clear.",
          name: "Sneha Kapoor",
          role: "Agile Coach",
          avatar: "/images/testimonials/avatar-card.jpg",
          linkedinHref: "https://www.linkedin.com/",
          company: "Summit Agile",
          packageLabel: "₹28 LPA",
          transitionLabel: "SM → Agile Coach",
        },
        {
          id: "story-6",
          quote:
            "From resume polish to partner intros, every step felt intentional. I landed a hybrid DevOps role in my target city.",
          name: "Arjun Desai",
          role: "DevOps Engineer",
          avatar: "/images/testimonials/avatar-strip-1.jpg",
          linkedinHref: "https://www.linkedin.com/",
          company: "PixelOps",
          packageLabel: "₹16 LPA",
          transitionLabel: "Support → DevOps",
        },
      ],
    },
    webinarsHeading: "Upcoming Webinars for Career Growth",
    webinarsSubtext:
      "Join live sessions that sharpen interview readiness, delivery skills, and role confidence.",
    cta: {
      eyebrow: "Ready for the next role conversation?",
      heading: "Book a free counselling session and map your placement pathway.",
      ctaLabel: "Talk to a Counsellor",
      ctaHref: "/contact-us",
    },
  };
}
