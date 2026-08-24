import type { Metadata } from "next";
import FaqsPageClient from "@/components/faqs/FaqsPageClient";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import { JsonLd } from "@/components/seo/JsonLd";
import { FAQ_ITEMS } from "@/data/faqsPageData";

export const metadata: Metadata = {
  title: "FAQs | Frequently Asked Questions | Empiric Management Solutions",
  description:
    "Explore answers to frequently asked questions about SAFe®, PMP®, Agile certifications, official exam vouchers, batch schedules, corporate training, payments, and refunds.",
  alternates: {
    canonical: "/faqs",
  },
  openGraph: {
    title: "Frequently Asked Questions (FAQs) | Empiric",
    description:
      "Find quick answers on certification exams, batch timings, early bird pricing, enterprise upskilling, and post-workshop support.",
    url: "/faqs",
    type: "website",
  },
};

export default function FaqsPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      "name": item.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": item.answer.replace(/\*\*/g, ""),
      },
    })),
  };

  return (
    <>
      <JsonLd data={faqSchema} />
      <Header />
      <main className="flex-1">
        <FaqsPageClient />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
