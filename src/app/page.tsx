import type { Metadata } from "next";
import ClientLogosSection from "@/components/home/ClientLogosSection";
import ContactBar from "@/components/home/ContactBar";
import CoursesSection from "@/components/home/CoursesSection";
import ExpertsSection from "@/components/home/ExpertsSection";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import HeroSection from "@/components/home/HeroSection";
import StatsSection from "@/components/home/StatsSection";
import TeamSection from "@/components/home/TeamSection";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import TrainingPartnersSection from "@/components/home/TrainingPartnersSection";
import WhoWeAreSection from "@/components/home/WhoWeAreSection";

// Previously relied entirely on the layout.tsx fallback (plan Section 8A gap:
// every page shared one identical title/description). This gives Home its own,
// while keeping the same copy the layout already used so nothing visibly changes.
export const metadata: Metadata = {
  title: "Empiric Management Solutions | Educate. Empower. Enrich.",
  description:
    "Empiric offers instructor-led Agile, SAFe, Scrum, PMP, Kanban and AI training for professionals, teams, and organizations.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Empiric Management Solutions | Educate. Empower. Enrich.",
    description:
      "Empiric offers instructor-led Agile, SAFe, Scrum, PMP, Kanban and AI training for professionals, teams, and organizations.",
    url: "/",
    type: "website",
  },
};

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="flex-1">
        <HeroSection />
        <ClientLogosSection />
        <WhoWeAreSection />
        <CoursesSection />
        <StatsSection />
        <TeamSection />
        <ExpertsSection />
        <TestimonialsSection />
        <TrainingPartnersSection />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
