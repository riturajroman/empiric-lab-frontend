import type { ContactPageData } from "@/types/contact";

const PHONE = "+91 73 38 38 6668";
const PHONE_TEL = "+917338386668";
const EMAIL = "info@empiriclab.in";
const ADDRESS =
  "MIG 132, Road #1, KPHB Colony, Hyderabad, Telangana, India – 500085";
const WHATSAPP_HREF = "https://wa.me/917338386668";

export async function getContactPageData(): Promise<ContactPageData> {
  return {
    hero: {
      eyebrow: "Talk to a learning advisor",
      heading: "Let's find the right learning path for you.",
      subtext:
        "Ask about certification choices, upcoming batches, corporate training, or a course tailored to your team.",
      pills: ["Course guidance", "Batch information", "Team training"],
      image: "/images/contact/contact-us.jpg",
      imageAlt: "Learning advisor speaking with a learner on a call",
      floatingCard: {
        title: "Fast, human guidance",
        description: "Our team typically responds within one business day.",
      },
    },
    enquiry: {
      form: {
        eyebrow: "Send an enquiry",
        heading: "Tell us what you're working toward.",
        subtext: "Share a few details and we'll connect you with the right person.",
        firstNameLabel: "First Name",
        firstNamePlaceholder: "Your first name",
        lastNameLabel: "Last Name",
        lastNamePlaceholder: "Your last name",
        emailLabel: "Work Email",
        emailPlaceholder: "you@company.com",
        phoneLabel: "Phone Number",
        phonePlaceholder: "+91 98765 43210",
        reasonLabel: "Reason for contact",
        messageLabel: "How can we help?",
        messagePlaceholder: "Tell us about your goals, role, or team needs…",
        submitLabel: "Send enquiry",
        disclaimer:
          "By submitting, you agree that Empiric Management Solutions may contact you about this enquiry.",
      },
      direct: {
        eyebrow: "Contact directly",
        heading: "Prefer a quick conversation?",
        subtext: "Choose the channel that works best for you.",
        channels: [
          {
            id: "call",
            index: "01",
            label: "Call us",
            value: PHONE,
            href: `tel:${PHONE_TEL}`,
          },
          {
            id: "email",
            index: "02",
            label: "Email us",
            value: EMAIL,
            href: `mailto:${EMAIL}`,
          },
          {
            id: "whatsapp",
            index: "03",
            label: "WhatsApp",
            value: "Chat with our team",
            href: WHATSAPP_HREF,
          },
          {
            id: "address",
            index: "04",
            label: "Visit us",
            value: ADDRESS,
            href: "https://goo.gl/maps/rudqqCCcRzyokQeCA",
          },
        ],
        org: {
          title: "For organizations",
          body: "We can shape private, role-based training around your teams, delivery model, and goals.",
          linkLabel: "Explore corporate training",
          linkHref: "/corporate-training",
        },
      },
    },
  };
}
