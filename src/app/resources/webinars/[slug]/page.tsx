import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import CounsellingCtaBanner from "@/components/shared/CounsellingCtaBanner";
import RelatedUpcomingWebinars from "@/components/webinars/RelatedUpcomingWebinars";
import WebinarDetailBody from "@/components/webinars/WebinarDetailBody";
import WebinarDetailHero from "@/components/webinars/WebinarDetailHero";
import {
  getRelatedUpcomingWebinars,
  getUpcomingWebinarBySlug,
  getUpcomingWebinarSlugs,
} from "@/data/webinars";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const slugs = await getUpcomingWebinarSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getUpcomingWebinarBySlug(slug);
  if (!data) return { title: "Webinars | Empiric" };

  return {
    title: `${data.title} | Empiric Management Solutions`,
    description: data.description,
  };
}

export default async function WebinarDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [data, related] = await Promise.all([
    getUpcomingWebinarBySlug(slug),
    getRelatedUpcomingWebinars(slug),
  ]);
  if (!data) notFound();

  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F8F9FB]">
        <WebinarDetailHero data={data} />
        <WebinarDetailBody data={data} />
        <RelatedUpcomingWebinars webinars={related} />
        <CounsellingCtaBanner
          data={{
            eyebrow: "Ready to join this live session?",
            heading: "Reserve your free seat and learn with Empiric experts.",
            ctaLabel: "Register Now",
            ctaHref: "#register",
          }}
        />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
