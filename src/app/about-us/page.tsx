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
  title: "About Us | Empiric Management Solutions",
  description:
    "Empiric is a leading training, certification, and consulting company in India — delivering outcome-based programs, result-oriented consulting, and Agile transformation.",
};

const CORE_OFFERINGS = [
  {
    id: "training",
    title: "Outcome-Based Training",
    description:
      "Outcome-based pieces of training and certifications across the breadth of industry frameworks and practices, including Neuro-linguistic Programming (NLP).",
  },
  {
    id: "consulting",
    title: "Result-Oriented Consulting",
    description:
      "Result-oriented consulting, encompassing Enterprise, Program-level, Team-level, and need-based scenarios.",
  },
  {
    id: "non-it",
    title: "Agile Beyond IT",
    description: "Agile implementation in Non-IT sectors.",
  },
];

const VALUES = [
  "Delight Every Client",
  "Execute with Empathy",
  "Elevate the Game",
  "Develop Team Values",
  "Innovate, Never Imitate",
  "Win With Integrity",
];

const REASONS = [
  "Use of NLP (Neurolinguistic Programming) techniques in training leading to highly effective delivery",
  "Overall training delivery based on TBR (Training from the Back of the Room), a renowned method for highly impactful training",
  "Training is tied to specific outcomes so clients know what to expect at the end of the training",
  "Result-oriented consulting that ensures the objective of consulting engagement is 100% fulfilled",
  "Agile Implementation in Non-IT",
];

function CheckIcon() {
  return (
    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary-700 shadow-[0_6px_16px_rgba(234,78,26,0.35)]">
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

export default function AboutUsPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F7F8FA]">
        {/* Hero — full-bleed about-us.png */}
        <section className="relative isolate min-h-[min(88vh,820px)] overflow-hidden">
          <div className="absolute inset-0">
            <Image
              src="/about-us.png"
              alt=""
              fill
              priority
              sizes="100vw"
              className="scale-105 object-cover object-[center_35%] animate-[about-hero-zoom_18s_ease-out_forwards]"
            />
            <div className="absolute inset-0 bg-[linear-gradient(105deg,rgba(8,28,58,0.92)_0%,rgba(29,89,171,0.78)_48%,rgba(8,28,58,0.55)_100%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_20%,rgba(234,78,26,0.28),transparent_55%)]" />
            <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-[#F7F8FA] to-transparent" />
          </div>

          <div className="container relative flex min-h-[min(88vh,820px)] flex-col justify-end pb-14 pt-10 sm:pb-16 sm:pt-12 lg:justify-center lg:pb-24 lg:pt-16">
            <div className="max-w-3xl animate-[about-rise_0.9s_ease-out_both]">
              <Breadcrumbs
                items={[
                  { id: "home", label: "Home", href: "/", isHome: true },
                  { id: "about", label: "About Us" },
                ]}
                variant="light"
              />

              <p className="mt-6 font-heading text-sm font-bold tracking-[0.22em] text-secondary-300 uppercase sm:text-base">
                Empiric Management Solutions
              </p>
              <h1 className="mt-3 font-heading text-[2.5rem] leading-[1.05] font-bold tracking-tight text-white sm:text-5xl lg:text-[4rem]">
                About Us
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-8 text-white/90 sm:text-lg sm:leading-8">
                One of India&apos;s leading premier training, certification, and
                consulting companies — built around high NPS and lasting customer
                satisfaction.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                <HashScrollLink
                  href="/contact-us"
                  className="inline-flex items-center justify-center rounded-full bg-secondary-700 px-7 py-3.5 font-heading text-base font-bold text-white shadow-[0_12px_32px_rgba(234,78,26,0.35)] transition hover:brightness-110"
                >
                  Talk to Us
                </HashScrollLink>
                <Link
                  href="/corporate-training"
                  className="inline-flex items-center justify-center rounded-full border border-white/35 bg-white/10 px-7 py-3.5 font-heading text-base font-bold text-white backdrop-blur-sm transition hover:bg-white/18"
                >
                  Corporate Training
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Core offerings */}
        <section className="relative -mt-6 pb-6 sm:-mt-8 sm:pb-8">
          <div className="container">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
              {CORE_OFFERINGS.map((item, index) => (
                <article
                  key={item.id}
                  className="group relative overflow-hidden rounded-2xl border border-white/80 bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)] transition duration-500 hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(29,89,171,0.14)] sm:p-7"
                  style={{ animationDelay: `${index * 120}ms` }}
                >
                  <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-primary-700 to-secondary-700 opacity-90" />
                  <span className="font-heading text-xs font-bold tracking-[0.18em] text-secondary-700 uppercase">
                    0{index + 1}
                  </span>
                  <h2 className="mt-3 font-heading text-xl font-bold text-[#0B1B33]">
                    {item.title}
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-[#475569] sm:text-base sm:leading-7">
                    {item.description}
                  </p>
                </article>
              ))}
            </div>
            <p className="mx-auto mt-8 max-w-3xl text-center text-base leading-8 text-[#475569] sm:text-lg">
              We always strive for high NPS across all our services, so our
              customers&apos; satisfaction is what keeps us going!
            </p>
          </div>
        </section>

        {/* What We Do */}
        <section className="relative overflow-hidden py-14 sm:py-16 lg:py-20">
          <div className="absolute inset-0">
            <Image
              src="/images/corporate/why/bg-pattern.jpg"
              alt=""
              fill
              sizes="100vw"
              className="object-cover opacity-25"
            />
            <div className="absolute inset-0 bg-[#F7F8FA]/88" />
          </div>

          <div className="container relative grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-14">
            <div className="relative">
              <div className="relative aspect-4/5 overflow-hidden rounded-4xl shadow-[0_30px_80px_rgba(15,23,42,0.18)] sm:aspect-5/6">
                <Image
                  src="/images/consulting/hero/hero-image.jpg"
                  alt="Empiric practitioners facilitating learning and transformation"
                  fill
                  sizes="(min-width: 1024px) 44vw, 100vw"
                  className="object-cover object-center transition duration-700 hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-linear-to-t from-[#0B1B33]/55 via-transparent to-transparent" />
                <div className="absolute right-5 bottom-5 left-5 rounded-2xl bg-white/95 p-4 shadow-lg backdrop-blur-sm sm:right-6 sm:bottom-6 sm:left-6 sm:p-5">
                  <p className="font-heading text-sm font-bold tracking-wide text-primary-700 uppercase">
                    Based in Hyderabad
                  </p>
                  <p className="mt-1 text-sm leading-6 text-[#334155]">
                    Helping professionals and companies across India get trained,
                    certified, and transformed through Agile.
                  </p>
                </div>
              </div>
              <div className="absolute -top-4 -left-4 hidden size-24 rounded-full border-4 border-secondary-700/20 sm:block lg:-left-6" />
            </div>

            <div>
              <SectionBadge variant="solid">What We Do</SectionBadge>
              <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight text-[#0B1B33] sm:text-4xl">
                What We Do?
              </h2>
              <p className="mt-5 text-base leading-8 text-[#475569] sm:text-lg sm:leading-8">
                We offer trainings for professionals in both public and
                corporate settings. The courses have been designed with this idea
                in mind and we offer you customized solutions for all your
                training needs. Based out in India Hyderabad for now we helped
                professionals and companies across India get trained, acquire
                certification, upskill, cross-skill employees and also helped in
                transforming companies by adopting Agile.
              </p>

              <ol className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {VALUES.map((value, index) => (
                  <li
                    key={value}
                    className="flex items-center gap-3 rounded-2xl border border-[#E8EEF5] bg-white/90 px-4 py-3.5 shadow-[0_8px_24px_rgba(15,23,42,0.04)] transition hover:border-primary-700/25 hover:shadow-[0_12px_28px_rgba(29,89,171,0.1)]"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-700 font-heading text-sm font-bold text-white">
                      {index + 1}
                    </span>
                    <span className="font-heading text-sm font-semibold text-[#0B1B33] sm:text-base">
                      {value}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Vision & Mission */}
        <section className="relative overflow-hidden py-16 sm:py-20">
          <div className="absolute inset-0">
            <Image
              src="/images/whoweare/bg.jpg"
              alt=""
              fill
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-primary-700/92" />
          </div>

          <div className="container relative">
            <div className="mx-auto max-w-2xl text-center">
              <SectionBadge className="border-white/30 bg-white/10 text-white">
                Purpose
              </SectionBadge>
              <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Vision &amp; Mission
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
              <div className="rounded-[1.75rem] border border-white/15 bg-white/10 p-7 backdrop-blur-md transition hover:bg-white/14 sm:p-9">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-secondary-700 font-heading text-lg font-bold text-white">
                  V
                </div>
                <h3 className="mt-5 font-heading text-2xl font-bold text-white">
                  Vision
                </h3>
                <p className="mt-4 text-base leading-8 text-white/92 sm:text-lg sm:leading-8">
                  To make organizational transformation simple for everyone to
                  meet the contemporary customer needs.
                </p>
              </div>
              <div className="rounded-[1.75rem] border border-white/15 bg-white/10 p-7 backdrop-blur-md transition hover:bg-white/14 sm:p-9">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-white font-heading text-lg font-bold text-primary-700">
                  M
                </div>
                <h3 className="mt-5 font-heading text-2xl font-bold text-white">
                  Mission
                </h3>
                <p className="mt-4 text-base leading-8 text-white/92 sm:text-lg sm:leading-8">
                  To bring Consulting, Training, Mentoring and Coaching under one
                  roof to transform the organizations into a new way of working.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Why Choose Empiric */}
        <section className="relative overflow-hidden py-14 sm:py-16 lg:py-20">
          <div className="container">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
              <div className="relative order-2 lg:order-1">
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  <div className="relative aspect-3/4 overflow-hidden rounded-3xl shadow-[0_20px_50px_rgba(15,23,42,0.14)]">
                    <Image
                      src="/images/whoweare/photo-2.png"
                      alt="Empiric instructor mentoring learners"
                      fill
                      sizes="(min-width: 1024px) 22vw, 45vw"
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="relative mt-8 aspect-3/4 overflow-hidden rounded-3xl shadow-[0_20px_50px_rgba(15,23,42,0.14)] sm:mt-12">
                    <Image
                      src="/images/whoweare/photo-3.png"
                      alt="Empiric expert facilitating a session"
                      fill
                      sizes="(min-width: 1024px) 22vw, 45vw"
                      className="object-cover object-center"
                    />
                  </div>
                </div>
                <div className="absolute -bottom-3 left-1/2 z-10 w-[min(90%,280px)] -translate-x-1/2 rounded-2xl bg-primary-700 px-5 py-4 text-center text-white shadow-[0_16px_40px_rgba(29,89,171,0.35)]">
                  <p className="font-heading text-sm font-bold tracking-wide uppercase">
                    Industry Leaders
                  </p>
                  <p className="mt-1 text-xs leading-5 text-white/85">
                    Renowned practitioners &amp; subject matter experts
                  </p>
                </div>
              </div>

              <div className="order-1 lg:order-2">
                <SectionBadge variant="outline">Why Empiric</SectionBadge>
                <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight text-[#0B1B33] sm:text-4xl">
                  Why Choose Empiric
                </h2>
                <p className="mt-5 text-base leading-8 text-[#475569] sm:text-lg sm:leading-8">
                  We, at Empiric, have a team of renowned industry leaders and
                  accomplished subject matter experts. Their brilliant blend of
                  expertise and knowledge ensures consistency and quality of our
                  services.
                </p>
                <p className="mt-4 text-base leading-8 text-[#475569] sm:text-lg sm:leading-8">
                  Needless to say, our focus on customer satisfaction leads the
                  way.
                </p>
              </div>
            </div>

            <div className="mt-16 sm:mt-20">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                <h3 className="font-heading text-2xl font-bold tracking-tight text-[#0B1B33] sm:text-3xl">
                  Reasons To Choose Empiric
                </h3>
                <HashScrollLink
                  href="/contact-us"
                  className="inline-flex items-center gap-2 font-heading text-sm font-bold tracking-wide text-secondary-700 uppercase transition hover:text-primary-700"
                >
                  Start a conversation
                  <span aria-hidden>→</span>
                </HashScrollLink>
              </div>

              <ul className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
                {REASONS.map((reason, index) => (
                  <li
                    key={reason}
                    className={`group flex items-start gap-4 rounded-2xl border border-[#E8EEF5] bg-white px-5 py-5 shadow-[0_10px_30px_rgba(15,23,42,0.04)] transition duration-300 hover:-translate-y-0.5 hover:border-secondary-700/30 hover:shadow-[0_18px_40px_rgba(234,78,26,0.1)] sm:px-6 sm:py-6 ${
                      index === REASONS.length - 1 && REASONS.length % 2 === 1
                        ? "md:col-span-2 md:max-w-2xl md:justify-self-center"
                        : ""
                    }`}
                  >
                    <CheckIcon />
                    <span className="text-base leading-7 text-[#334155] sm:text-[17px] sm:leading-8">
                      {reason}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Closing CTA band */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0">
            <Image
              src="/images/course-detail/hero.jpg"
              alt=""
              fill
              sizes="100vw"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,28,58,0.94),rgba(29,89,171,0.88))]" />
          </div>
          <div className="container relative flex flex-col items-start justify-between gap-6 py-12 sm:flex-row sm:items-center sm:py-14">
            <div className="max-w-2xl">
              <h2 className="font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Ready to transform how your teams learn and lead?
              </h2>
              <p className="mt-3 text-base leading-7 text-white/85 sm:text-lg">
                Explore certification programs or speak with an advisor about a
                customized learning path.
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
        @keyframes about-hero-zoom {
          from { transform: scale(1.08); }
          to { transform: scale(1); }
        }
        @keyframes about-rise {
          from { opacity: 0; transform: translateY(28px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
}
