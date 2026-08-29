import type { Metadata } from "next";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import SectionBadge from "@/components/ui/SectionBadge";
import { ArrowRight, Globe, Sparkles } from "lucide-react";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title:
    "Our Communities | Connect, Learn & Grow | Empiric Management Solutions",
  description:
    "Join Empiric's dedicated Agile & Scrum communities across WhatsApp (Agile Nest), LinkedIn, YouTube, Instagram, X (Twitter), and Facebook. Connect with practitioners, participate in free meetups, and advance your career.",
  openGraph: {
    title: "Our Communities | Empiric Management Solutions",
    description:
      "Connect with fellow practitioners, join Agile Nest on WhatsApp, engage on LinkedIn, watch YouTube masterclasses, and grow together.",
    url: "https://www.empiriclab.in/our-communities",
  },
};

const WHATSAPP_COMMUNITY_URL =
  "https://chat.whatsapp.com/Hr1UHPIW8ze6VEKjvDHLv8";
const LINKEDIN_COMMUNITY_URL =
  "https://www.linkedin.com/company/empiric-management-solutions/";
const YOUTUBE_COMMUNITY_URL =
  "https://www.youtube.com/channel/UCYWDEzwLNjZ_bWkjdQVUPOA/";
const INSTAGRAM_COMMUNITY_URL = "https://www.instagram.com/empiricmanagement/";
const FACEBOOK_COMMUNITY_URL =
  "https://www.facebook.com/empiricmanagementsolutions/";
const X_COMMUNITY_URL = "https://x.com/EmpiricManagem1";

interface CommunityChannel {
  id: string;
  name: string;
  badge: string;
  tagline: string;
  description: string;
  focusLabel: string;
  ctaText: string;
  ctaHref: string;
  brandColor: string;
  brandBorder: string;
  badgeClass: string;
  iconBg: string;
  buttonClass: string;
  iconType:
    | "whatsapp"
    | "linkedin"
    | "youtube"
    | "instagram"
    | "x"
    | "facebook";
}

const CHANNELS: CommunityChannel[] = [
  {
    id: "whatsapp",
    name: "Agile Nest — WhatsApp Community",
    badge: "WhatsApp Community · Agile Nest",
    tagline: "Live Sprint Q&A, Daily Agile Insights & Peer Discussions",
    description:
      "Agile Nest is our community created to connect people and support practitioners throughout their Agile journey. Experience active daily peer support, live doubt clearing, and continuous collaboration with Scrum Masters, Product Owners, and Agile Coaches.",
    focusLabel: "Daily Peer Discussions & Q&A",
    ctaText: "Join WhatsApp Group",
    ctaHref: WHATSAPP_COMMUNITY_URL,
    brandColor: "#25D366",
    brandBorder: "border-emerald-200/80 hover:border-emerald-400",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    iconBg: "bg-[#25D366] text-white shadow-emerald-500/30",
    buttonClass:
      "bg-[#25D366] hover:bg-[#20ba5a] text-white shadow-md shadow-[#25D366]/25 hover:shadow-lg hover:shadow-[#25D366]/35",
    iconType: "whatsapp",
  },
  {
    id: "linkedin",
    name: "Empiric Professional Network",
    badge: "LinkedIn Network · Enterprise & Leaders",
    tagline: "Professional Networking, Enterprise Agility & Career Growth",
    description:
      "Connect with our premier network of Agile Leaders, Enterprise Transformation Leads, Hiring Managers, and Certified Alumni on LinkedIn. Share your professional milestones, discover industry best practices, and engage with thought leaders.",
    focusLabel: "Professional Network & Thought Leadership",
    ctaText: "Join on LinkedIn",
    ctaHref: LINKEDIN_COMMUNITY_URL,
    brandColor: "#0A66C2",
    brandBorder: "border-blue-200/80 hover:border-blue-400",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    iconBg: "bg-[#0A66C2] text-white shadow-blue-500/30",
    buttonClass:
      "bg-[#0A66C2] hover:bg-[#004182] text-white shadow-md shadow-[#0A66C2]/25 hover:shadow-lg hover:shadow-[#0A66C2]/35",
    iconType: "linkedin",
  },
  {
    id: "youtube",
    name: "Empiric Learning Hub",
    badge: "YouTube Channel · Video Masterclasses",
    tagline:
      "Video Masterclasses, Interview Masteries & Practical Tool Tutorials",
    description:
      "Our official YouTube channel delivers video masterclasses, certification exam walkthroughs, and practical software demos (Jira, Confluence, Miro, Azure DevOps) to help you master agility visually at your own pace.",
    focusLabel: "Video Masterclasses & Tool Walkthroughs",
    ctaText: "Subscribe on YouTube",
    ctaHref: YOUTUBE_COMMUNITY_URL,
    brandColor: "#DC2626",
    brandBorder: "border-red-200/80 hover:border-red-400",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
    iconBg: "bg-[#DC2626] text-white shadow-red-500/30",
    buttonClass:
      "bg-[#DC2626] hover:bg-[#B91C1C] text-white shadow-md shadow-[#DC2626]/25 hover:shadow-lg hover:shadow-[#DC2626]/35",
    iconType: "youtube",
  },
  {
    id: "instagram",
    name: "Agile Bites & Culture",
    badge: "Instagram Community · Visual Bites & Stories",
    tagline: "Visual Framework Cheat Sheets, Daily Quizzes & Learner Stories",
    description:
      "Master complex agile concepts in seconds with visual carousels, framework cheat sheets, daily poll quizzes, and behind-the-scenes highlights from our classroom cohorts and corporate training sessions.",
    focusLabel: "Visual Frameworks & Daily Quizzes",
    ctaText: "Follow on Instagram",
    ctaHref: INSTAGRAM_COMMUNITY_URL,
    brandColor: "#E1306C",
    brandBorder: "border-pink-200/80 hover:border-pink-400",
    badgeClass: "bg-pink-50 text-pink-700 border-pink-200",
    iconBg:
      "bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white shadow-pink-500/30",
    buttonClass:
      "bg-gradient-to-r from-[#E1306C] to-[#C13584] hover:from-[#C13584] hover:to-[#8134AF] text-white shadow-md shadow-pink-500/25 hover:shadow-lg hover:shadow-pink-500/35",
    iconType: "instagram",
  },
  {
    id: "x",
    name: "Real-Time Agile Pulse",
    badge: "X (Twitter) Hub · Industry News & Trends",
    tagline: "Instant Framework Updates, Curated Threads & Agile Debates",
    description:
      "Stay in sync with the global agile movement through real-time updates, curated thread summaries, framework revisions, and active commentary on emerging trends like AI-enabled agility.",
    focusLabel: "Real-Time News & Industry Commentary",
    ctaText: "Follow on X (Twitter)",
    ctaHref: X_COMMUNITY_URL,
    brandColor: "#0F172A",
    brandBorder: "border-slate-300 hover:border-slate-500",
    badgeClass: "bg-slate-100 text-slate-800 border-slate-300",
    iconBg: "bg-[#0F172A] text-white shadow-slate-500/30",
    buttonClass:
      "bg-[#0F172A] hover:bg-[#1E293B] text-white shadow-md shadow-slate-900/25 hover:shadow-lg hover:shadow-slate-900/35",
    iconType: "x",
  },
  {
    id: "facebook",
    name: "Global Agile Circle",
    badge: "Facebook Community · Global Peer Circles",
    tagline: "Global Peer Gatherings, Study Groups & Event Archives",
    description:
      "An inclusive global gathering place for practitioners worldwide to form exam study groups, revisit meetup photo archives, participate in live video roundtables, and share learning resources.",
    focusLabel: "Peer Study Groups & Event Albums",
    ctaText: "Join on Facebook",
    ctaHref: FACEBOOK_COMMUNITY_URL,
    brandColor: "#1877F2",
    brandBorder: "border-sky-200/80 hover:border-sky-400",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    iconBg: "bg-[#1877F2] text-white shadow-sky-500/30",
    buttonClass:
      "bg-[#1877F2] hover:bg-[#0C63D4] text-white shadow-md shadow-[#1877F2]/25 hover:shadow-lg hover:shadow-[#1877F2]/35",
    iconType: "facebook",
  },
];

function ChannelIcon({ type }: { type: CommunityChannel["iconType"] }) {
  switch (type) {
    case "whatsapp":
      return (
        <svg className="size-6" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zM12.05 20.21c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.212 8.212 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c.02 4.54-3.68 8.23-8.22 8.23zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.66.31-.23.25-.88.86-.88 2.1 0 1.24.9 2.43 1.03 2.6.12.17 1.77 2.7 4.28 3.79.6.26 1.07.41 1.43.53.6.19 1.15.16 1.58.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.11-.23-.18-.48-.3z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg className="size-6" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.6a1.64 1.64 0 0 0-1.66 1.64 1.65 1.65 0 0 0 1.66 1.65 1.65 1.65 0 0 0 1.65-1.65A1.64 1.64 0 0 0 7.83 6.6z" />
        </svg>
      );
    case "youtube":
      return (
        <svg className="size-6" viewBox="0 0 24 24" fill="currentColor">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      );
    case "instagram":
      return (
        <svg className="size-6" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
        </svg>
      );
    case "x":
      return (
        <svg className="size-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "facebook":
      return (
        <svg className="size-6" viewBox="0 0 24 24" fill="currentColor">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      );
  }
}

export default function OurCommunitiesPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8FAFC]">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-linear-to-b from-[#EEF5FF] via-[#F4F8FD] to-[#F8FAFC] pt-8 pb-12 lg:pt-12 lg:pb-16">
          {/* Subtle Ambient Glow */}
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 right-0 size-96 rounded-full bg-primary-700/10 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute top-1/2 -left-24 size-80 rounded-full bg-secondary-700/10 blur-3xl"
          />

          <div className="container relative z-10">
            <Breadcrumbs
              items={[
                { id: "home", label: "Home", href: "/", isHome: true },
                { id: "our-communities", label: "Our Communities" },
              ]}
            />

            <div className="mt-8 max-w-3xl">
              <SectionBadge
                variant="outline"
                className="border-[#1D59AB]/30 bg-white/90 text-[#1D59AB] shadow-xs"
              >
                <Sparkles className="mr-1.5 size-3.5 text-secondary-700" />
                Community Initiatives
              </SectionBadge>

              <h1 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-[#0B1B33] sm:text-4xl lg:text-5xl">
                Our <span className="text-secondary-700">Communities</span>
              </h1>
              <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                Connect, learn, share, and grow with Agile, Scrum, and SAFe®
                practitioners. Explore our dedicated channels tailored for live
                peer mentoring, career advancement, and continuous learning.
              </p>
            </div>
          </div>
        </section>

        {/* Dedicated Channel Cards Grid */}
        <section className="pb-16 sm:pb-20 lg:pb-24">
          <div className="container">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-700/10 px-3.5 py-1 text-xs font-bold text-primary-700">
                <Globe className="size-3.5" />
                Dedicated Platform Hubs
              </span>
              <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-[#0B1B33] sm:text-3xl lg:text-4xl">
                Choose Your Community Channel
              </h2>
              <p className="mt-3 text-sm text-slate-600 sm:text-base">
                Each of our official platforms is crafted for a distinct
                learning experience. Join one or all to connect with fellow
                practitioners.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
              {CHANNELS.map((channel) => (
                <div
                  key={channel.id}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border ${channel.brandBorder} bg-white p-7 sm:p-9 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl`}
                >
                  {/* Subtle Top Accent Strip */}
                  <div
                    className="absolute top-0 inset-x-0 h-1.5"
                    style={{ backgroundColor: channel.brandColor }}
                  />

                  {/* Channel Header & Description */}
                  <div>
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${channel.iconBg} shadow-md`}
                      >
                        <ChannelIcon type={channel.iconType} />
                      </div>
                      <div>
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${channel.badgeClass}`}
                        >
                          {channel.badge}
                        </span>
                        <h3 className="mt-1 font-heading text-xl font-bold text-[#0B1B33] sm:text-2xl">
                          {channel.name}
                        </h3>
                      </div>
                    </div>

                    <p className="mt-3 text-sm font-semibold text-slate-700">
                      {channel.tagline}
                    </p>

                    <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                      {channel.description}
                    </p>
                  </div>

                  {/* Channel Footer & Action Button */}
                  <div className="mt-8 border-t border-slate-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <span className="inline-flex items-center rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 border border-slate-100">
                      {channel.focusLabel}
                    </span>
                    <a
                      href={channel.ctaHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] ${channel.buttonClass}`}
                    >
                      <span>{channel.ctaText}</span>
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
