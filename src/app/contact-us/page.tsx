import type { Metadata } from "next";
import ContactEnquirySection from "@/components/contact/ContactEnquirySection";
import ContactHeroSection from "@/components/contact/ContactHeroSection";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import { getContactPageData } from "@/data/contact";

export const metadata: Metadata = {
  title: "Contact Us | Empiric Management Solutions",
  description:
    "Talk to a learning advisor about certifications, upcoming batches, corporate training, or a course tailored to your team.",
};

export default async function ContactUsPage() {
  const data = await getContactPageData();

  return (
    <>
      <Header />
      <main className="flex-1">
        <ContactHeroSection data={data.hero} />
        <ContactEnquirySection data={data.enquiry} />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
