import type { Metadata } from "next";
import Image from "next/image";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import SectionBadge from "@/components/ui/SectionBadge";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Our Community | Agile Nest | Empiric Management Solutions",
  description:
    "Agile Nest is our community created to connect people and support practitioners throughout their Agile journey.",
};

const WHATSAPP_COMMUNITY_URL =
  "https://chat.whatsapp.com/Hr1UHPIW8ze6VEKjvDHLv8";
const LINKEDIN_COMMUNITY_URL =
  "https://www.linkedin.com/company/empiric-management-solutions/";
const YOUTUBE_COMMUNITY_URL =
  "https://www.youtube.com/channel/UCYWDEzwLNjZ_bWkjdQVUPOA/";
const INSTAGRAM_COMMUNITY_URL =
  "https://www.instagram.com/empiricmanagement/";
const FACEBOOK_COMMUNITY_URL =
  "https://www.facebook.com/empiricmanagementsolutions/";
const X_COMMUNITY_URL =
  "https://x.com/EmpiricManagem1";

export default function OurCommunityPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        {/* Top Header & Breadcrumbs */}
        <section className="relative overflow-hidden bg-linear-to-b from-[#EEF5FF] via-[#F4F8FD] to-[#F8F9FB] pt-8 pb-12 lg:pt-10 lg:pb-16">
          <div className="container">
            <Breadcrumbs
              items={[
                { id: "home", label: "Home", href: "/", isHome: true },
                { id: "our-community", label: "Our Community" },
              ]}
            />

            <div className="mt-6 max-w-3xl">
              <SectionBadge
                variant="outline"
                className="border-[#1D59AB]/30 bg-white/90 text-[#1D59AB] shadow-xs"
              >
                <span className="mr-1.5 inline-block size-2 rounded-full bg-emerald-500 animate-pulse" />
                Community Initiative
              </SectionBadge>

              <h1 className="mt-3 font-heading text-3xl font-extrabold tracking-tight text-[#0B1B33] sm:text-4xl lg:text-5xl">
                Our Community
              </h1>
              <p className="mt-3 text-base text-[#475569] sm:text-lg">
                Connect with fellow practitioners, share experiences, and
                advance your Agile journey together.
              </p>
            </div>
          </div>
        </section>

        {/* Agile Nest Main Section */}
        <section className="bg-white py-14 sm:py-16 lg:py-20">
          <div className="container">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-14">
              {/* Left: Narrative Content */}
              <div className="lg:col-span-7">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-secondary-700/10 px-3 py-1 text-xs font-bold text-secondary-700">
                    Featured Initiative
                  </span>
                </div>

                <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-[#0B1B33] sm:text-4xl">
                  Agile <span className="text-secondary-700">Nest</span>
                </h2>

                <div className="mt-6 space-y-5 text-base leading-relaxed text-[#475569] sm:text-lg">
                  <p>
                    <strong className="text-[#0B1B33]">Agile Nest</strong> is
                    our community created to connect people and support
                    practitioners throughout their Agile journey. We provide
                    mentoring and coaching tracks to support people as a
                    community service.
                  </p>

                  <p>
                    We regularly organize meetups on emerging trends in the
                    Agile space, along with complimentary workshops,
                    simulations, and gamification sessions to help members
                    understand the latest happenings in the Agile world.
                  </p>

                  <p>
                    Agile Nest also provides opportunities for community members
                    to share their experiences and expertise. It serves as a
                    platform for aspiring consultants, coaches, mentors, and
                    trainers to upskill themselves by collaborating with others.
                  </p>

                  <p className="rounded-2xl border-l-4 border-primary-700 bg-[#EEF5FF]/60 p-4.5 text-sm font-medium text-[#0B1B33] sm:text-base">
                    We also support meetup groups and focused communities around{" "}
                    <strong className="text-primary-700 font-bold">
                      Scaled Agile and other emerging Agile practices
                    </strong>
                    .
                  </p>
                </div>
              </div>

              {/* Right: Media Showcase */}
              <div className="lg:col-span-5">
                <div className="relative mx-auto max-w-md">
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -inset-4 rounded-3xl bg-linear-to-tr from-secondary-700/15 via-primary-700/15 to-transparent blur-2xl opacity-70"
                  />

                  <div className="relative overflow-hidden rounded-3xl border-4 border-white bg-slate-100 shadow-2xl">
                    <div className="relative h-72 sm:h-96 w-full overflow-hidden">
                      <Image
                        src="/images/whoweare/photo-1.jpg"
                        alt="Agile Nest Community Collaborative Session"
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 480px"
                        className="object-cover transition duration-700 hover:scale-105"
                        priority
                      />
                      <div className="absolute inset-0 bg-linear-to-t from-[#0B1B33]/85 via-[#0B1B33]/25 to-transparent" />
                    </div>

                    <div className="absolute bottom-0 inset-x-0 p-6 text-white sm:p-7">
                      <span className="inline-block rounded-full bg-secondary-700 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-xs">
                        Agile Nest
                      </span>
                      <p className="mt-2 font-heading text-lg font-bold sm:text-xl text-white">
                        Learn, Share, and Upskill Together
                      </p>
                      <p className="mt-1 text-xs text-slate-200">
                        Mentoring tracks, simulations, and emerging Agile
                        practices.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Join Our Community Section */}
        <section className="py-14 sm:py-16 lg:py-20">
          <div className="container">
            <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#0B1B33] via-[#0D2447] to-[#1D59AB] p-8 text-center text-white shadow-2xl sm:p-12 lg:p-16">
              {/* Subtle background glow */}
              <div
                aria-hidden
                className="pointer-events-none absolute -right-20 -top-20 z-0 size-80 rounded-full bg-[#25D366]/10 blur-3xl"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute -left-20 -bottom-20 z-0 size-80 rounded-full bg-[#0A66C2]/15 blur-3xl"
              />

              <div className="relative z-10 mx-auto max-w-3xl">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#25D366]/20 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#25D366] backdrop-blur">
                  <span className="size-2 rounded-full bg-[#25D366] animate-pulse" />
                  Connect with Practitioners
                </span>

                <h2 className="mt-5 font-heading text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[40px]">
                  Join Our Community
                </h2>

                <p className="mt-4 text-base leading-relaxed text-slate-200 sm:text-lg">
                  Connect with fellow practitioners, share your experience,
                  learn from others, and grow together with the Agile community.
                </p>

                {/* Primary Community Action Buttons (WhatsApp & LinkedIn) */}
                <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                  <a
                    href={WHATSAPP_COMMUNITY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-full bg-[#25D366] px-7 py-4 font-heading text-base font-bold text-white shadow-lg shadow-[#25D366]/35 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#20ba5a] hover:shadow-xl hover:shadow-[#25D366]/45 active:scale-[0.98] cursor-pointer"
                  >
                    <svg
                      className="size-5 shrink-0"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zM12.05 20.21c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.212 8.212 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c.02 4.54-3.68 8.23-8.22 8.23zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.66.31-.23.25-.88.86-.88 2.1 0 1.24.9 2.43 1.03 2.6.12.17 1.77 2.7 4.28 3.79.6.26 1.07.41 1.43.53.6.19 1.15.16 1.58.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.11-.23-.18-.48-.3z" />
                    </svg>
                    <span>Join WhatsApp Group &rarr;</span>
                  </a>

                  <a
                    href={LINKEDIN_COMMUNITY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-full bg-[#0A66C2] px-7 py-4 font-heading text-base font-bold text-white shadow-lg shadow-[#0A66C2]/35 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#004182] hover:shadow-xl hover:shadow-[#0A66C2]/45 active:scale-[0.98] cursor-pointer"
                  >
                    <svg
                      className="size-5 shrink-0"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.6a1.64 1.64 0 0 0-1.66 1.64 1.65 1.65 0 0 0 1.66 1.65 1.65 1.65 0 0 0 1.65-1.65A1.64 1.64 0 0 0 7.83 6.6z" />
                    </svg>
                    <span>Join on LinkedIn &rarr;</span>
                  </a>
                </div>

                {/* Additional Community & Social Channels */}
                <div className="mt-10 border-t border-white/10 pt-7">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Connect Across Our Official Channels
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                    <a
                      href={YOUTUBE_COMMUNITY_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:border-red-400/40 hover:bg-red-500/20 hover:text-white cursor-pointer"
                    >
                      <svg
                        className="size-4 text-red-400"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                      </svg>
                      YouTube
                    </a>

                    <a
                      href={INSTAGRAM_COMMUNITY_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:border-pink-400/40 hover:bg-pink-500/20 hover:text-white cursor-pointer"
                    >
                      <svg
                        className="size-4 text-pink-400"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                      </svg>
                      Instagram
                    </a>

                    <a
                      href={X_COMMUNITY_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300/40 hover:bg-white/20 hover:text-white cursor-pointer"
                    >
                      <svg
                        className="size-3.5 text-slate-200"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                      X (Twitter)
                    </a>

                    <a
                      href={FACEBOOK_COMMUNITY_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-400/40 hover:bg-blue-500/20 hover:text-white cursor-pointer"
                    >
                      <svg
                        className="size-4 text-blue-400"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                      </svg>
                      Facebook
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
