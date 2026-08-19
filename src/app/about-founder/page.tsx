import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import HashScrollLink from "@/components/ui/HashScrollLink";
import SectionBadge from "@/components/ui/SectionBadge";

export const metadata: Metadata = {
  title:
    "About Our Founder | Dr. Koti Reddy Bhavanam | Empiric Management Solutions",
  description:
    "Meet Dr. Koti Reddy Bhavanam, Ph.D. — Chief Consultant at Empiric with 25+ years in Agile, enterprise transformation, coaching, and global training leadership.",
};

const HIGHLIGHT_STATS = [
  { value: "25+", label: "Years in IT & Agile" },
  { value: "10K+", label: "Professionals Trained" },
  { value: "12+", label: "Years Agile Coaching" },
  { value: "Global", label: "US & Philippines Delivery" },
];

const SYNOPSIS = [
  "25+ Years of experience in the field of IT in ERP, Healthcare, Banking, and manufacturing.",
  "16 years of experience in agile methodologies.",
  "12 years of rich agile coaching experience on enterprise agile transformation.",
  "8 years Agile Project Manager experience.",
  "3 years of experience in Kanban coaching and trainings.",
  "3 years of experience in training executives and leadership teams globally.",
  "3 years of experience with Release management as a Release Manager.",
  "Experienced Scrum and scaling agile Trainer.",
  "NLP practitioner, coach, and trainer.",
  "Trained about 10,000 employees at present and previous companies in agile scrum, kanban, and XP practices.",
  "Produced 750 PSMs, 300 PMI ACPs, 400 SAs, 100 TKPs, 300 KMPs, and 250 PMPs.",
  "Trained 500 employees on DevOps / TDD / BDD / ATDD / CI / CD.",
  "International training delivery experience in US and Philippines.",
];

const TRANSFORMATIONS = [
  "Led the agile implementation at United Technologies for Carrier, OTIS and their fire and security products. Traveled to their US counterparts at Salem, Syracuse, and NJ for leadership buy-in and socialization.",
  "Led the agile transformation at Optum (United Health Group) for various locations in India and US. The complete end-to-end implementation including DevOps for various businesses like Optum Health, United Health Care and Product Engineering & Data Solutions.",
  "Helped in setting up the offshore agile scrum and kanban teams at Oracle to support Primavera global business unit.",
  "Worked with various clients with Symphony Services on supporting their agile transformation.",
  "Worked as a consultant for Emids organization for their scaling agile transformation.",
  "Worked as a consultant for Galaxy and Exusia for their agile transformation using scrum and kanban.",
];

const ACCOMPLISHMENTS = [
  "TOP TRAINER of the year for four consecutive years (2013, 2014, 2015, 2016, 2017 & 2018) award for agile trainings delivery at United Health Group.",
  "Received “Sustaining Edge Award-2011” for Operation Excellence in United Health Group.",
  "Received “LIVE Leadership Award-2012” for Implementing agile at scaling at United Health Group.",
  "Received “Manager Excellence-2013, 2014 & 2015” Award for outstanding contributions on agile transformation at United Health Group.",
  "IMPAX award for three consecutive years (2013, 2014 & 2015) at Optum.",
  "Participated in Agile Olympiad at Bangalore in 2013 and won 5 prizes.",
  "Speaker at agile India meeting at Hyderabad and Bangalore conducted by UNICOM in 2013, 2014, 2015 and 2016.",
  "Speaker at PMI local chapter on agile topics for the last 5 years.",
  "Best paper award from Sathya Bhama University, Chennai in 2011.",
  "Presented technical paper in management at 5 national and international seminars.",
  "Best Paper award for the managing changing customer needs at Optum and UT, test next symposium.",
  "Achieved Hall of Fame award twice for agile scrum implementation from Symphony Services, Bangalore.",
  "Awarded Performance Excellence award twice on project to product mindset and implementing agile using scrum framework from Primavera Inc., Philadelphia, PA.",
  "Submitted four technical papers on management for ISSN printing.",
  "Published articles and blogs with various bodies like Scrum Alliance and ISSN.",
];

const EDUCATION = [
  {
    year: "2000",
    title: "B. Tech",
    detail: "Electronics and Telecommunications Engineering",
  },
  {
    year: "2005",
    title: "MBA",
    detail: "Operations Management",
  },
  {
    year: "2011",
    title: "IIM Bangalore",
    detail: "Project, Program & Portfolio Management",
  },
  {
    year: "2019",
    title: "Ph.D.",
    detail: "Management Science from JNTU, Hyderabad",
  },
];

const EXPERIENCE = [
  {
    dates: "Nov’19 – Present",
    role: "Chief Consultant",
    company: "Empiric Management Solutions",
  },
  {
    dates: "June’19 – Nov’19",
    role: "Chief Consultant",
    company: "United Technologies",
  },
  {
    dates: "May’11 – June’19",
    role: "Head - Agile Practice",
    company: "United Health Group & Oracle",
  },
  {
    dates: "Jan’10 – May’11",
    role: "Release Train Engineer",
    company: "Symphony Services",
  },
  {
    dates: "Nov’05 – Jan’10",
    role: "Senior Scrum Master",
    company: "—",
  },
  {
    dates: "Dec’01 – Nov’05",
    role: "Senior Test Lead",
    company: "ISTQ Solutions",
  },
];

const CERT_OUTPUT = [
  { label: "PSMs", value: "750" },
  { label: "PMI-ACPs", value: "300" },
  { label: "SAs", value: "400" },
  { label: "TKPs", value: "100" },
  { label: "KMPs", value: "300" },
  { label: "PMPs", value: "250" },
];

function CheckIcon({ tone = "orange" }: { tone?: "orange" | "blue" }) {
  const bg = tone === "orange" ? "bg-secondary-700" : "bg-primary-700";
  return (
    <span
      className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full ${bg} shadow-[0_6px_16px_rgba(29,89,171,0.25)]`}
    >
      <svg width="13" height="11" viewBox="0 0 12 10" fill="none" aria-hidden>
        <path
          d="M1 5.2L4.2 8.5L11 1.5"
          stroke="white"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export default function AboutFounderPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F7F8FA]">
        {/* Hero */}
        <section className="relative isolate overflow-hidden">
          <div className="absolute inset-0">
            <Image
              src="/images/whoweare/bg.jpg"
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-[linear-gradient(115deg,rgba(8,28,58,0.94)_0%,rgba(29,89,171,0.88)_55%,rgba(8,28,58,0.82)_100%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_85%_15%,rgba(234,78,26,0.28),transparent_50%)]" />
          </div>

          <div className="container relative py-10 sm:py-12 lg:py-16">
            <Breadcrumbs
              items={[
                { id: "home", label: "Home", href: "/", isHome: true },
                { id: "about-us", label: "About Us", href: "/about-us" },
                { id: "founder", label: "About Our Founder" },
              ]}
              variant="light"
            />

            <div className="mt-8 grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
              <div className="animate-[founder-rise_0.85s_ease-out_both]">
                <SectionBadge className="border-white/30 bg-white/10 text-white">
                  Founder &amp; Chief Consultant
                </SectionBadge>
                <h1 className="mt-5 font-heading text-[2.1rem] leading-[1.1] font-bold tracking-tight text-white sm:text-5xl lg:text-[3.35rem]">
                  Dr. Koti Reddy Bhavanam,{" "}
                  <span className="text-secondary-300">Ph.D.</span>
                </h1>
                <p className="mt-5 max-w-2xl text-base leading-8 text-white/90 sm:text-lg sm:leading-8">
                  Self-driven, passionate and result-oriented professional with
                  25+ years of rich experience in Agile projects. Managed
                  Software development &amp; testing projects spread
                  geographically in both dispersed and distributed delivery
                  model.
                </p>

                <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                  {HIGHLIGHT_STATS.map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-white/15 bg-white/10 px-4 py-4 backdrop-blur-sm"
                    >
                      <p className="font-heading text-2xl font-bold text-white sm:text-[1.7rem]">
                        {stat.value}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-white/75 sm:text-sm">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:gap-4">
                  <HashScrollLink
                    href="/contact-us"
                    className="inline-flex items-center justify-center rounded-full bg-secondary-700 px-7 py-3.5 font-heading text-base font-bold text-white shadow-[0_12px_32px_rgba(234,78,26,0.35)] transition hover:brightness-110"
                  >
                    Connect with Empiric
                  </HashScrollLink>
                  <Link
                    href="/about-us"
                    className="inline-flex items-center justify-center rounded-full border border-white/35 bg-white/10 px-7 py-3.5 font-heading text-base font-bold text-white backdrop-blur-sm transition hover:bg-white/18"
                  >
                    About Empiric
                  </Link>
                </div>
              </div>

              <div className="relative mx-auto w-full max-w-md lg:mx-0 lg:max-w-none animate-[founder-rise_1s_ease-out_both]">
                <div className="absolute -inset-3 rounded-4xl bg-linear-to-br from-secondary-700/40 via-transparent to-white/20 blur-2xl" />
                <div className="relative overflow-hidden rounded-4xl border border-white/20 bg-white/10 shadow-[0_30px_80px_rgba(0,0,0,0.35)] backdrop-blur-sm">
                  <div className="relative aspect-600/600">
                    <Image
                      src="/dr-koti.jpg"
                      alt="Dr. Koti Reddy Bhavanam speaking at a professional training session"
                      fill
                      priority
                      sizes="(min-width: 1024px) 420px, 90vw"
                      className="object-cover object-[center_20%]"
                    />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-[#081C3A]/90 via-[#081C3A]/35 to-transparent p-5 pt-16 sm:p-6">
                    <p className="font-heading text-sm font-bold tracking-wide text-white uppercase">
                      Practitioner. Coach. Trainer.
                    </p>
                    <p className="mt-1 text-sm text-white/80">
                      Enterprise Agile transformation &amp; leadership
                      enablement
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Synopsis */}
        <section className="relative py-14 sm:py-16 lg:py-20">
          <div className="container">
            <div className="mx-auto max-w-3xl text-center">
              <SectionBadge variant="solid">Synopsis</SectionBadge>
              <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight text-[#0B1B33] sm:text-4xl">
                Core Expertise at a Glance
              </h2>
              <p className="mt-4 text-base leading-8 text-[#475569] sm:text-lg">
                A career defined by enterprise Agile leadership, coaching depth,
                and measurable credential outcomes across global teams.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {CERT_OUTPUT.map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-[#E8EEF5] bg-white px-3 py-5 text-center shadow-[0_10px_28px_rgba(15,23,42,0.05)]"
                >
                  <p className="font-heading text-2xl font-bold text-primary-700">
                    {item.value}
                  </p>
                  <p className="mt-1 text-xs font-semibold tracking-wide text-[#64748B] uppercase">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>

            <ul className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-2">
              {SYNOPSIS.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 rounded-2xl border border-[#E8EEF5] bg-white px-5 py-4 shadow-[0_8px_24px_rgba(15,23,42,0.04)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(29,89,171,0.1)]"
                >
                  <CheckIcon />
                  <span className="text-sm leading-7 text-[#334155] sm:text-base sm:leading-7">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Agile Transformation */}
        <section className="relative overflow-hidden py-14 sm:py-16 lg:py-20">
          <div className="absolute inset-0 bg-primary-700" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_0%_0%,rgba(234,78,26,0.22),transparent_45%)]" />
          <div className="container relative">
            <div className="max-w-3xl">
              <SectionBadge className="border-white/30 bg-white/10 text-white">
                Transformation Leadership
              </SectionBadge>
              <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Agile Transformation Working Experience
              </h2>
              <p className="mt-4 text-base leading-8 text-white/85 sm:text-lg">
                Hands-on enterprise transformation across healthcare, product
                engineering, manufacturing, and global delivery organizations.
              </p>
            </div>

            <ul className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-2">
              {TRANSFORMATIONS.map((item, index) => (
                <li
                  key={item}
                  className="flex items-start gap-4 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm transition hover:bg-white/14 sm:p-6"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary-700 font-heading text-sm font-bold text-white">
                    {index + 1}
                  </span>
                  <p className="text-sm leading-7 text-white/92 sm:text-base sm:leading-7">
                    {item}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Accomplishments */}
        <section className="relative overflow-hidden py-14 sm:py-16 lg:py-20">
          <div className="absolute inset-0">
            <Image
              src="/images/corporate/why/bg-pattern.jpg"
              alt=""
              fill
              sizes="100vw"
              className="object-cover opacity-30"
            />
            <div className="absolute inset-0 bg-[#F7F8FA]/9" />
          </div>

          <div className="container relative">
            <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <SectionBadge variant="outline">Recognition</SectionBadge>
                <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight text-[#0B1B33] sm:text-4xl">
                  Key Accomplishments
                </h2>
              </div>
              <p className="max-w-md text-sm leading-7 text-[#64748B] sm:text-base">
                Awards, speaking engagements, and research contributions
                spanning a decade of Agile excellence.
              </p>
            </div>

            <ul className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
              {ACCOMPLISHMENTS.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 rounded-2xl border border-[#E8EEF5] bg-white px-5 py-5 shadow-[0_10px_28px_rgba(15,23,42,0.04)] transition hover:border-secondary-700/25 hover:shadow-[0_16px_36px_rgba(234,78,26,0.1)]"
                >
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-[#FFF1EA] text-secondary-700">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden
                    >
                      <path d="M14.6 8.2c.7-1.2.9-2.5.5-3.6-.3-.9-1-1.6-1.9-2l-.7 1.8c.3.1.5.4.6.7.2.5.1 1.1-.3 1.8L11.4 9l1.6 1 1.6-1.8zM9.4 8.2 11 10l1.6-1-1.4-2.2c-.4-.7-.5-1.3-.3-1.8.1-.3.3-.5.6-.7L10.8 2.5c-.9.4-1.6 1.1-1.9 2-.4 1.1-.2 2.4.5 3.7zM12 11.2l-2.4-1.5-1.3 1.7c-.8 1.1-1.1 2.3-.8 3.5.3 1.1 1.1 2 2.1 2.4L10 15.4c-.4-.1-.7-.5-.8-.9-.2-.5 0-1.1.4-1.7L11 11.2zm0 0 2.4-1.5 1.3 1.7c.8 1.1 1.1 2.3.8 3.5-.3 1.1-1.1 2-2.1 2.4l.4 1.9c1-.4 1.8-1.3 2.1-2.4.3-1.2 0-2.4-.8-3.5L14.4 9.7 12 11.2zm-1.3 8.3h2.6v2.3h-2.6zM8.8 17.2h6.4v2H8.8z" />
                    </svg>
                  </span>
                  <span className="text-sm leading-7 text-[#334155] sm:text-base sm:leading-7">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Education */}
        <section className="py-14 sm:py-16 lg:py-20">
          <div className="container">
            <div className="mx-auto max-w-3xl text-center">
              <SectionBadge variant="solid">Education</SectionBadge>
              <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight text-[#0B1B33] sm:text-4xl">
                Academic Journey
              </h2>
            </div>

            <div className="relative mx-auto mt-12 max-w-4xl">
              <div className="absolute top-8 right-8 left-8 hidden h-0.5 bg-linear-to-r from-primary-700 via-secondary-700 to-primary-700 md:block" />
              <ol className="grid grid-cols-1 gap-5 md:grid-cols-4 md:gap-4">
                {EDUCATION.map((item, index) => (
                  <li key={item.year} className="relative text-center md:pt-2">
                    <div className="relative z-10 mx-auto flex size-16 items-center justify-center rounded-full border-4 border-white bg-primary-700 font-heading text-sm font-bold text-white shadow-[0_12px_28px_rgba(29,89,171,0.3)] md:mb-5">
                      {item.year}
                    </div>
                    <div className="mt-4 rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-[0_10px_28px_rgba(15,23,42,0.05)] md:mt-0">
                      <p className="font-heading text-lg font-bold text-[#0B1B33]">
                        {item.title}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-[#475569]">
                        {item.detail}
                      </p>
                      <p className="mt-3 text-xs font-bold tracking-wide text-secondary-700 uppercase md:hidden">
                        Step {index + 1}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Work Experience */}
        <section className="relative overflow-hidden pb-16 sm:pb-20">
          <div className="container">
            <div className="overflow-hidden rounded-[1.75rem] border border-[#E8EEF5] bg-white shadow-[0_20px_60px_rgba(15,23,42,0.06)]">
              <div className="border-b border-[#E8EEF5] bg-linear-to-r from-primary-700 to-[#163f7c] px-6 py-7 sm:px-8">
                <SectionBadge className="border-white/30 bg-white/10 text-white">
                  Career
                </SectionBadge>
                <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight text-white">
                  Work Experience
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full text-left">
                  <thead>
                    <tr className="border-b border-[#E8EEF5] bg-[#F8FAFC] text-xs tracking-wide text-[#64748B] uppercase">
                      <th className="px-6 py-4 font-bold sm:px-8">Duration</th>
                      <th className="px-6 py-4 font-bold sm:px-8">Role</th>
                      <th className="px-6 py-4 font-bold sm:px-8">
                        Organization
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {EXPERIENCE.map((row, index) => (
                      <tr
                        key={`${row.dates}-${row.role}`}
                        className={`border-b border-[#EEF2F7] last:border-b-0 ${
                          index === 0 ? "bg-[#FFF8F5]" : "bg-white"
                        }`}
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-primary-700 sm:px-8 sm:text-base">
                          {row.dates}
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold text-[#0B1B33] sm:px-8 sm:text-base">
                          {row.role}
                        </td>
                        <td className="px-6 py-4 text-sm text-[#475569] sm:px-8 sm:text-base">
                          {row.company}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0">
            <Image
              src="/images/course-detail/hero.jpg"
              alt=""
              fill
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,28,58,0.94),rgba(29,89,171,0.88))]" />
          </div>
          <div className="container relative flex flex-col items-start justify-between gap-6 py-12 sm:flex-row sm:items-center sm:py-14">
            <div className="max-w-2xl">
              <h2 className="font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Learn from practitioner-led expertise
              </h2>
              <p className="mt-3 text-base leading-7 text-white/85 sm:text-lg">
                Explore Empiric programs shaped by decades of enterprise Agile
                transformation and coaching experience.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/safe"
                className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3.5 font-heading text-base font-bold text-primary-700 transition hover:bg-white/92"
              >
                Explore Courses
              </Link>
              <HashScrollLink
                href="/contact-us"
                className="inline-flex items-center justify-center rounded-full bg-secondary-700 px-6 py-3.5 font-heading text-base font-bold text-white transition hover:brightness-110"
              >
                Contact Us
              </HashScrollLink>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <ContactBar />
      <style>{`
        @keyframes founder-rise {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
}
