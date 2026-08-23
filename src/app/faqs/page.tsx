import type { Metadata } from "next";
import Link from "next/link";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "FAQs | Frequently Asked Questions | Empiric Management Solutions",
  description:
    "Find answers to frequently asked questions about courses, certifications, exams, schedules, payments, and refunds.",
};

const FAQ_ITEMS = [
  {
    q: "How do I enroll in a course or certification batch?",
    a: "You can browse any course on our website, view the upcoming schedule, and click 'Enroll Now' or 'Register' to complete checkout with instant access.",
  },
  {
    q: "Are the courses instructor-led or self-paced?",
    a: "We offer live interactive instructor-led training delivered by accredited industry practitioners, along with post-training practice materials, recordings, and exam prep.",
  },
  {
    q: "Do I receive a certificate upon course completion?",
    a: "Yes. Upon completing the course and any associated accreditation requirements (e.g., Scrum Alliance, Scaled Agile, PMI), you will receive the official global certification and digital badge.",
  },
  {
    q: "What payment methods are supported?",
    a: "We support all major credit cards, debit cards, UPI, net banking, and corporate invoicing through secure payment gateways.",
  },
  {
    q: "Can I reschedule my training batch if an emergency occurs?",
    a: "Yes. Please contact our support team at info@empiriclab.in or reach out via our contact page at least 48 hours in advance to reschedule to an upcoming batch.",
  },
];

export default function FaqsPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <section className="bg-[#EEF5FF] py-12 lg:py-16">
          <div className="container">
            <Breadcrumbs
              items={[
                { id: "home", label: "Home", href: "/", isHome: true },
                { id: "faqs", label: "FAQs" },
              ]}
            />
            <div className="mt-6 max-w-3xl">
              <span className="inline-flex rounded-full bg-secondary-700/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-secondary-700">
                Help & Answers
              </span>
              <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-[#0B1B33] sm:text-4xl lg:text-5xl">
                Frequently Asked Questions
              </h1>
              <p className="mt-4 text-base leading-7 text-[#475569] sm:text-lg">
                Have questions about our training formats, certifications, or exams? Browse common answers below or get in touch with our team.
              </p>
            </div>
          </div>
        </section>

        <section className="py-16 sm:py-20 lg:py-24">
          <div className="container max-w-4xl">
            <div className="flex flex-col gap-4">
              {FAQ_ITEMS.map((item, index) => (
                <div
                  key={index}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-slate-300"
                >
                  <h3 className="font-heading text-base font-bold text-slate-900 sm:text-lg">
                    {item.q}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-12 rounded-3xl bg-primary-900 p-8 text-center text-white sm:p-12">
              <h2 className="font-heading text-2xl font-bold sm:text-3xl">
                Still have questions?
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-300 sm:text-base">
                Our advisors are available to help you choose the right course and certification roadmap.
              </p>
              <div className="mt-6">
                <Link
                  href="/contact-us"
                  className="inline-flex rounded-full bg-secondary-700 px-8 py-3.5 font-heading text-base font-bold text-white shadow-lg transition hover:brightness-105"
                >
                  Contact Support
                </Link>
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
