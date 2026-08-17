import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import ResourceComingSoonSection from "@/components/resources/ResourceComingSoonSection";
import type { ResourceComingSoon } from "@/lib/resource-coming-soon";

/** Listing chrome when a resource page is in coming-soon mode — header, section, footer only. */
export default function ResourceComingSoonView({ comingSoon }: { comingSoon: ResourceComingSoon }) {
  return (
    <>
      <Header />
      <main className="flex flex-1 flex-col bg-[#F8F9FB]">
        <ResourceComingSoonSection comingSoon={comingSoon} />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
