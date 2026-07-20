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
